import { DefaultTreeAdapterTypes, parse, serialize } from "parse5"

import { addSegment } from "../segments"
import { parseTimestamp, TimestampFormatter } from "../timestamp"
import { Segment } from "../types"

/**
 * Regular expression to detect `<html>` tag
 */
const PATTERN_HTML_TAG = /^< *html.*?>/i

/**
 * Regular expression to detect transcript data where `<time>` is followed by `<p>`
 */
const PATTERN_HTML_TIME_P = /(?<time><time>\d[\d:.,]*?<\/time>)[ \t\r\n]*?(?<body><p>.*?<\/p>)/i

/**
 * Regular expression to detect transcript data where `<p>` is followed by `<time>`
 */
const PATTERN_HTML_P_TIME = /(?<body><p>.*?<\/p>)[ \t\r\n]*?(?<time><time>\d[\d:.,]*?<\/time>)/i

type HTMLSegmentPart = {
    cite: string
    time: string
    text: string
}

/**
 * Determines if the value of data is a valid HTML transcript format
 * @param data The transcript data
 * @returns True: data is valid HTML transcript format
 */
export const isHTML = (data: string): boolean => {
    return (
        data.startsWith("<!--") ||
        PATTERN_HTML_TAG.test(data) ||
        PATTERN_HTML_TIME_P.test(data) ||
        PATTERN_HTML_P_TIME.test(data)
    )
}

/**
 * Updates HTML Segment parts if expected HTML segment
 * @param element HTML segment to check
 * @param segmentPart Current segment parts
 * @returns Updated HTML Segment part and segment data for next segment (if fields encountered)
 */
const updateSegmentPartFromElement = (
    element: DefaultTreeAdapterTypes.Element,
    segmentPart: HTMLSegmentPart,
): {
    current: HTMLSegmentPart
    next: HTMLSegmentPart
} => {
    const currentSegmentPart = segmentPart
    const nextSegmentPart: HTMLSegmentPart = {
        cite: "",
        time: "",
        text: "",
    }

    if (element.tagName.toUpperCase() === "CITE") {
        if (currentSegmentPart.cite === "") {
            currentSegmentPart.cite = serialize(element)
        } else {
            nextSegmentPart.cite = serialize(element)
        }
    } else if (element.tagName.toUpperCase() === "TIME") {
        if (currentSegmentPart.time === "") {
            currentSegmentPart.time = serialize(element)
        } else {
            nextSegmentPart.time = serialize(element)
        }
    } else if (element.tagName.toUpperCase() === "P") {
        if (currentSegmentPart.text === "") {
            currentSegmentPart.text = serialize(element)
        } else {
            nextSegmentPart.text = serialize(element)
        }
    }
    return { current: currentSegmentPart, next: nextSegmentPart }
}

/**
 * Create Segment from HTML segment parts
 * @param segmentPart HTML segment data
 * @param lastSpeaker Name of last speaker. Will be used if no speaker found in `segmentLines`
 * @returns Created segment
 */
const createSegmentFromSegmentPart = (segmentPart: HTMLSegmentPart, lastSpeaker: string): Segment => {
    const calculatedSpeaker = segmentPart.cite ? segmentPart.cite : lastSpeaker
    const startTime = parseTimestamp(segmentPart.time)

    return {
        startTime,
        startTimeFormatted: TimestampFormatter.format(startTime),
        endTime: 0,
        endTimeFormatted: TimestampFormatter.format(0),
        speaker: calculatedSpeaker.replace(":", "").trimEnd(),
        body: segmentPart.text,
    }
}

/**
 * Parse HTML data and create {@link Segment} for each segment data found in data
 * @param elements HTML elements containing transcript data
 * @returns Segments created from HTML data
 */
const getSegmentsFromHTMLElements = (elements: Array<DefaultTreeAdapterTypes.Node>): Array<Segment> => {
    let outSegments: Array<Segment> = []
    let lastSpeaker = ""

    let segmentPart: HTMLSegmentPart = {
        cite: "",
        time: "",
        text: "",
    }
    let nextSegmentPart: HTMLSegmentPart = {
        cite: "",
        time: "",
        text: "",
    }

    elements.forEach((element, count) => {
        const segmentParts =
            "tagName" in element
                ? updateSegmentPartFromElement(element, segmentPart)
                : {
                      current: segmentPart,
                      next: {
                          cite: "",
                          time: "",
                          text: "",
                      },
                  }
        segmentPart = segmentParts.current
        nextSegmentPart = segmentParts.next

        if (
            count === elements.length - 1 ||
            Object.keys(nextSegmentPart).filter((x) => nextSegmentPart[x] === "").length !== 3
        ) {
            // time is required
            if (segmentPart.time === "") {
                console.warn(`Segment ${count} does not contain time information, ignoring`)
            } else {
                const segment = createSegmentFromSegmentPart(segmentPart, lastSpeaker)
                lastSpeaker = segment.speaker

                // update endTime of previous Segment
                const totalSegments = outSegments.length
                if (totalSegments > 0) {
                    outSegments[totalSegments - 1].endTime = segment.startTime
                    outSegments[totalSegments - 1].endTimeFormatted = TimestampFormatter.format(
                        outSegments[totalSegments - 1].endTime,
                    )
                }

                outSegments = addSegment(segment, outSegments)
            }

            // clear
            segmentPart = nextSegmentPart
            nextSegmentPart = {
                cite: "",
                time: "",
                text: "",
            }
        }
    })

    return outSegments
}

/**
 * Parse HTML data to an Array of {@link Segment}
 * @param data The transcript data
 * @returns An array of Segments from the parsed data
 * @throws {TypeError} When `data` is not valid HTML format
 */
export const parseHTML = (data: string): Array<Segment> => {
    const dataTrimmed = data.trim()

    if (!isHTML(dataTrimmed)) {
        throw new TypeError(`Data is not valid HTML format`)
    }

    const document = parse(data)
    const htmlElement = document.childNodes.find((node) => "tagName" in node && node.tagName === "html")
    if (!htmlElement || !("tagName" in htmlElement)) {
        return []
    }

    const bodyElement = htmlElement.childNodes.find((node) => "tagName" in node && node.tagName === "body")
    const root = bodyElement && "tagName" in bodyElement ? bodyElement : htmlElement

    return getSegmentsFromHTMLElements(root.childNodes)
}

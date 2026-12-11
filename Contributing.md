# Contributing

Thank you for your interest in contributing to this project.

## Issues/Feature Requests

If you have encountered an issue or would like a feature to be added, please create a [GitHub Issue](https://github.com/stevencrader/transcriptator/issues) for the project.

## Code Contributions

Before making any changes or building the project locally, install [NodeJS 24.22.0](https://nodejs.org/) and [npm 12.2.1](https://www.npmjs.com/) or newer.

1. For this repository
2. Clone the forked copy of the project
3. Change to the project directory
4. Before making changes, pull the latest changes from the upstream repo
5. Create a new branch
6. Make any changes
7. Track changes
8. Commit changes to branch
9. Push changes to the forked project
10. When all changes are complete, create a [Pull Request](https://github.com/stevencrader/transcriptator/pulls) to merge the changes to the `master` branch.

    - Add a title and description of the changes
    - If fixing an open Issue, reference the issue number using the GitHub syntax: `#2`
    - For a Pull Request to be accepted, all GitHub actions must pass.
        - Run the `lint-fix` script and resolve any issues.
        - Run the `test` script and resolve any failing tests.
            - If new features added, write new tests to cover the changes.
            - To get a coverage report run the `test:coverage` script

## Publishing Releases

Publishing a GitHub Release runs the publish workflow. Its tag must match the version in `package.json` (for example, tag `v1.1.5` for version `1.1.5`); the workflow installs dependencies, runs tests, builds the package, and stages it on npm for review. Prerelease versions (for example, `1.2.0-rc.0`) are staged under the `beta` dist-tag; stable versions use `latest`. After reviewing the staged package in npm's **Staged Packages** tab, approve it with npm two-factor authentication to publish it. To stage an existing release again, manually run the workflow and provide its Git tag. Yarn installs from the same npm registry, so no separate Yarn publishing credentials are needed.

Before publishing, configure GitHub Actions trusted publishing for the `transcriptator` package on npmjs.com. Use owner `stevencrader`, repository `transcriptator`, and workflow filename `publish.yml`; leave **Allow npm publish** unchecked so this workflow can stage packages but cannot publish them directly. No npm token or Actions secret is required.

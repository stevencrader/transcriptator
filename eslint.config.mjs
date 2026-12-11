import js from "@eslint/js"
import prettierConfig from "eslint-config-prettier"
import importX from "eslint-plugin-import-x"
import jsdoc from "eslint-plugin-jsdoc"
import prettier from "eslint-plugin-prettier"
import sonarjs from "eslint-plugin-sonarjs"
import globals from "globals"
import tseslint from "typescript-eslint"

export default tseslint.config(
    {
        ignores: ["coverage/", "dist/", "node_modules/", "test/test_files/", "test/test_output/"],
    },
    js.configs.recommended,
    ...tseslint.configs.recommended,
    importX.flatConfigs.recommended,
    importX.flatConfigs.typescript,
    jsdoc.configs["flat/recommended"],
    sonarjs.configs.recommended,
    prettierConfig,
    {
        files: ["**/*.ts"],
        plugins: {
            prettier,
        },
        languageOptions: {
            globals: {
                ...globals.node,
            },
            parserOptions: {
                project: "./tsconfig-eslint.json",
                tsconfigRootDir: import.meta.dirname,
            },
        },
        settings: {
            "import-x/parsers": {
                "@typescript-eslint/parser": [".ts"],
            },
            "import-x/resolver": {
                typescript: {
                    alwaysTryTypes: true,
                    project: "./",
                },
            },
        },
        rules: {
            "prettier/prettier": "error",
            "import-x/no-extraneous-dependencies": [
                "error",
                {
                    devDependencies: true,
                },
            ],
            "no-underscore-dangle": "off",
            "@typescript-eslint/no-unused-vars": [
                "error",
                {
                    argsIgnorePattern: "^_",
                },
            ],
            "@typescript-eslint/explicit-function-return-type": "error",
            "no-plusplus": "off",
            "import-x/prefer-default-export": "off",
            "import-x/newline-after-import": "error",
            "import-x/order": [
                "error",
                {
                    "newlines-between": "always",
                },
            ],
            "no-return-await": "off",
            "no-await-in-loop": "off",
            "no-console": [
                "error",
                {
                    allow: ["debug", "warn", "error"],
                },
            ],
            "@typescript-eslint/no-use-before-define": "warn",
            "@typescript-eslint/return-await": ["error", "in-try-catch"],
            "preserve-caught-error": "off",
            "sonarjs/different-types-comparison": "off",
            "sonarjs/public-static-readonly": "off",
            "sonarjs/prefer-specific-assertions": "off",
            "sonarjs/unused-named-groups": "off",
            "jsdoc/require-param-type": 0,
            "jsdoc/require-returns-type": 0,
            "jsdoc/no-undefined-types": 0,
            "jsdoc/require-jsdoc": [
                "error",
                {
                    require: {
                        ArrowFunctionExpression: true,
                        ClassDeclaration: true,
                        ClassExpression: true,
                        FunctionDeclaration: true,
                        FunctionExpression: true,
                        MethodDefinition: true,
                    },
                },
            ],
        },
    },
    {
        files: ["**/*.test.ts", "test/*.ts", "test/**/*.ts"],
        rules: {
            "sonarjs/no-duplicate-string": "off",
        },
    },
)

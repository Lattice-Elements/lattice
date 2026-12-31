import stylistic from '@stylistic/eslint-plugin';
import globals from 'globals';
import agent from './tasks/lint/plugin.js';

const SOURCE_FILES = ['src/**/*.js', 'docs/_scripts/**/*.js'];
const NODE_FILES = ['tasks/**/*.js', 'eslint.config.js'];
const TEST_FILES = ['test/**/*.js', 'bench/**/*.js'];
const BROWSER_DRIVER_FILES = [
    'tasks/bench.js', 'tasks/browser.js', 'tasks/capacity.js', 'tasks/css-cost.js',
    'tasks/test.js',
    'tasks/test-package.js', 'tasks/test-templates.js', 'tasks/test-types.js',
    'tasks/templates/**/*.js',
    'tasks/docs/test.js', 'tasks/docs/capacityChecks.js', 'tasks/docs/layerChecks.js',
    'tasks/docs/review.js', 'tasks/docs/review/**/*.js'
];
const ALL_FILES = [...SOURCE_FILES, ...NODE_FILES, ...TEST_FILES];

export default [
    {
        ignores: [
            'build/', 'dist/', 'coverage/', 'benchmark-results/', '.ai/', 'templates/'
        ]
    },
    { linterOptions: { reportUnusedDisableDirectives: 'error' } },
    {
        files: SOURCE_FILES,
        languageOptions: {
            ecmaVersion: 'latest',
            sourceType: 'module',
            globals: globals.browser
        }
    },
    {
        files: NODE_FILES,
        languageOptions: {
            ecmaVersion: 'latest',
            sourceType: 'module',
            globals: globals.node
        }
    },
    {
        files: BROWSER_DRIVER_FILES,
        languageOptions: { globals: { ...globals.node, ...globals.browser } }
    },
    {
        files: TEST_FILES,
        languageOptions: {
            ecmaVersion: 'latest',
            sourceType: 'module',
            globals: { ...globals.browser, ...globals.jasmine }
        }
    },
    {
        files: ALL_FILES,
        rules: {
            'no-undef': 'error',
            'no-redeclare': 'error',
            'no-dupe-class-members': 'error',
            'no-constant-condition': 'warn',
            'array-callback-return': 'error',
            'for-direction': 'error',
            'getter-return': 'error',
            'no-async-promise-executor': 'error',
            'no-class-assign': 'error',
            'no-compare-neg-zero': 'error',
            'no-cond-assign': 'error',
            'no-const-assign': 'error',
            'no-debugger': 'warn',
            'no-dupe-args': 'error',
            'no-dupe-keys': 'error',
            'no-duplicate-case': 'error',
            'no-empty-character-class': 'error',
            'no-empty-pattern': 'error',
            'no-ex-assign': 'error',
            'no-fallthrough': 'warn',
            'no-func-assign': 'error',
            'no-import-assign': 'error',
            'no-inner-declarations': 'warn',
            'no-invalid-regexp': 'warn',
            'no-irregular-whitespace': 'error',
            'no-loss-of-precision': 'warn',
            'no-misleading-character-class': 'error',
            'no-new-native-nonconstructor': 'error',
            'no-obj-calls': 'error',
            'no-promise-executor-return': 'error',
            'no-prototype-builtins': 'warn',
            'no-self-assign': 'warn',
            'no-self-compare': 'error',
            'no-setter-return': 'error',
            'no-sparse-arrays': 'warn',
            'no-template-curly-in-string': 'warn',
            'no-this-before-super': 'error',
            'no-unassigned-vars': 'error',
            'no-unexpected-multiline': 'warn',
            'no-unmodified-loop-condition': 'warn',
            'no-unreachable': 'error',
            'no-unreachable-loop': 'warn',
            'no-unsafe-finally': 'warn',
            'no-unsafe-negation': 'error',
            'no-unsafe-optional-chaining': 'warn',
            'no-unused-private-class-members': 'warn',
            'no-unused-vars': ['warn', { args: 'none', ignoreRestSiblings: true }],
            'no-useless-assignment': 'warn',
            'no-useless-backreference': 'warn',
            'use-isnan': 'error',
            'valid-typeof': 'warn',

            'curly': ['error', 'multi-or-nest', 'consistent'],
            'eqeqeq': ['error', 'always', { null: 'ignore' }],
            'no-implied-eval': 'error',
            'no-with': 'error',

            'no-var': 'error',
            'prefer-const': 'warn',
            'object-shorthand': ['warn', 'always'],

            'no-nested-ternary': 'error',

            'max-len': ['warn', {
                code: 90,
                ignoreComments: false,
                ignoreStrings: false,
                ignoreTemplateLiterals: false
            }],

            'constructor-super': 'error',
            'no-useless-constructor': 'warn',
            'class-methods-use-this': 'off'
        }
    },
    {
        files: [...SOURCE_FILES, ...NODE_FILES],
        rules: {
            'max-lines': ['warn', {
                max: 300,
                skipBlankLines: true,
                skipComments: true
            }]
        }
    },
    {
        files: ALL_FILES,
        plugins: { '@stylistic': stylistic },
        rules: {
            '@stylistic/semi': ['error', 'always'],
            '@stylistic/quotes': ['error', 'single', {
                allowTemplateLiterals: 'always'
            }],
            '@stylistic/indent': ['error', 4, {
                CallExpression: { arguments: 'first' },
                ArrayExpression: 'first'
            }],
            '@stylistic/brace-style': ['error', '1tbs', {
                allowSingleLine: true
            }],
            '@stylistic/operator-linebreak': ['warn', 'before'],
            '@stylistic/comma-dangle': 'off'
        }
    },
    {
        files: ALL_FILES,
        plugins: { agent },
        rules: {
            'no-restricted-syntax': [
                'error',
                {
                    selector: 'IfStatement[alternate]',
                    message: 'Avoid else branches (AGENTS 2.2). Terminate the '
                        + 'exceptional case with return, continue, or break.'
                },
                {
                    selector: 'SwitchStatement',
                    message: 'Do not use switch (AGENTS 2.3). Use focused '
                        + 'functions or a lookup/implementation registry.'
                }
            ],
            'agent/regex-at-module-scope': 'error',
            'agent/jsdoc-syntax': 'error',
            'complexity': 'off',
            'agent/complexity': ['warn', 8],
            'max-depth': ['warn', 2]
        }
    },
    {
        files: TEST_FILES,
        rules: {
            'agent/regex-at-module-scope': 'off',
            'max-len': 'off'
        }
    }
];

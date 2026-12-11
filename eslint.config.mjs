import { defineConfig } from 'eslint/config';
import js from '@eslint/js';
import json from '@eslint/json';
import n from 'eslint-plugin-n';
import stylistic from '@stylistic/eslint-plugin';
import globals from 'globals';

export default defineConfig([
    {
        ignores: ['package-lock.json', 'target/'],
    },
    {
        files: ['**/*.js'],
        extends: [js.configs.recommended, n.configs['flat/recommended-script']],
        plugins: { '@stylistic': stylistic },
        languageOptions: {
            globals: globals.node,
        },
        rules: {
            'n/no-unpublished-require': 'off',
            'eqeqeq': 'error',
            'no-console': 'warn',
            '@stylistic/quotes': ['warn', 'single', { avoidEscape: true }],
            '@stylistic/indent': ['warn', 4, { SwitchCase: 1 }],
        },
    },
    {
        files: ['src/tests/**/*.js'],
        languageOptions: {
            globals: globals.mocha,
        },
    },
    {
        files: ['**/*.json'],
        language: 'json/json',
        extends: [json.configs.recommended],
    },
]);

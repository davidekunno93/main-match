import eslint from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import reactPlugin from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const getGameImportLimits = (gamesFolder) => [
    {
        regex: '^@/(room/(?!types$)|pages|router)',
        message: 'Games talk to the shell only through the props in games/types.ts.',
    },
    {
        regex: `^(@/games|${gamesFolder})/(?!(types|settings)$)`,
        message: 'Games must not import each other. Move shared pieces to src/components.',
    },
];

export default defineConfig([
    globalIgnores(['dist']),
    eslint.configs.recommended,
    tseslint.configs.recommended,
    reactHooks.configs.flat.recommended,
    {
        files: ['src/**/*.{ts,tsx}'],
        plugins: { react: reactPlugin },
        settings: { react: { version: 'detect' } },
        languageOptions: { globals: globals.browser },
        rules: {
            'react/function-component-definition': [
                'error',
                { namedComponents: 'arrow-function', unnamedComponents: 'arrow-function' },
            ],
            'react/jsx-boolean-value': ['error', 'never'],
            'react/jsx-curly-brace-presence': ['error', { props: 'never', children: 'never' }],
            'react/jsx-key': 'error',
            '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
            '@typescript-eslint/consistent-type-imports': 'error',
            'no-console': 'warn',
            'prefer-template': 'error',
        },
    },
    {
        // The shell only reaches games through the registry.
        files: ['src/{components,pages,room,router}/**/*.{ts,tsx}'],
        rules: {
            'no-restricted-imports': [
                'error',
                {
                    patterns: [
                        {
                            regex: '^@/games/(?!(registry|types|settings)$)',
                            message: 'Go through @/games/registry. The shell must not know about individual games.',
                        },
                    ],
                },
            ],
        },
    },
    // Games know nothing about rooms, networking, pages or each other. Subfolders reach other games one level further up.
    {
        files: ['src/games/*/*.{ts,tsx}'],
        rules: { 'no-restricted-imports': ['error', { patterns: getGameImportLimits('\\.\\.') }] },
    },
    {
        files: ['src/games/*/*/**/*.{ts,tsx}'],
        rules: { 'no-restricted-imports': ['error', { patterns: getGameImportLimits('\\.\\./\\.\\.') }] },
    },
]);

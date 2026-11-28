import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import angular from 'angular-eslint';
import globals from 'globals';

const CODE = '**/*.{js,mjs,cjs,ts,mts,cts}';

export default [
  {
    ignores: [
      'dist/',
      '.wrangler/',
      'node_modules/',
      'docs/',
      'brand/',
      'public/',
      'test-results/',
      'playwright-report/',
      '.lighthouseci/',
      '.angular/',
      'dist-angular/',
      'dist-dev/',
    ],
  },
  // JS/TS rules only for code files (not the inline Angular templates linted as *.html below).
  ...[js.configs.recommended, ...tseslint.configs.strict].map((c) => ({
    ...c,
    files: c.files ?? [CODE],
  })),
  {
    files: [CODE],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    rules: {
      '@typescript-eslint/consistent-type-imports': 'error',
      'no-console': ['warn', { allow: ['warn', 'error'] }],
    },
  },
  // Angular (DECISIONS §21.21): angular-eslint recommended rules for components, and the
  // recommended + accessibility rules for their inline templates (extracted by the processor).
  ...angular.configs.tsRecommended.map((c) => ({ ...c, files: ['angular/**/*.ts'] })),
  {
    files: ['angular/**/*.ts'],
    processor: angular.processInlineTemplates,
    rules: {
      // Angular components may be empty classes carrying only a decorator.
      '@typescript-eslint/no-extraneous-class': ['error', { allowWithDecorator: true }],
      '@angular-eslint/component-selector': [
        'error',
        { type: ['element', 'attribute'], prefix: 'lfae', style: 'kebab-case' },
      ],
    },
  },
  ...[...angular.configs.templateRecommended, ...angular.configs.templateAccessibility].map(
    (c) => ({ ...c, files: ['angular/**/*.html'] }),
  ),
];

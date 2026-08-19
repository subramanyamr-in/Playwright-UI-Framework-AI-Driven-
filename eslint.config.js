import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import eslintConfigPrettier from 'eslint-config-prettier';
import { defineConfig } from 'eslint/config';
import playwright from 'eslint-plugin-playwright';

// Allowed tags for Playwright tests
const ALLOWED_TAGS = ['@P1', '@P2', '@smoke', '@regression', '@e2e', '@sanity'];

export default defineConfig([
  // Global ignores
  {
    ignores: [
      'dist/**',
      'node_modules/**',
      'playwright-report/**',
      'test-results/**',
      'blob-report/**',
      'reports/**',
      'output/**',
      'temp/**',
    ],
  },

  // Base recommended configurations
  js.configs.recommended,
  ...tseslint.configs.recommended,
  playwright.configs['flat/recommended'],

  // Custom project rules & Playwright settings
  {
    files: ['**/*.{js,mjs,cjs,ts,mts,cts}'],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    rules: {
      // General JavaScript / TypeScript rules
      'no-console': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-require-imports': 'off',
      '@typescript-eslint/no-unused-vars': [
        'warn',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
        },
      ],

      // Playwright assertion rules
      'playwright/expect-expect': [
        'warn',
        {
          assertFunctionNames: [
            'expect',
            'assertPageTitle',
            'assertVisible',
            'assertTrue',
            'assertFalse',
            'assertEquals',
            'assertUtils.*',
            'AssertUtils.*',
            '*.assert*',
            'assert*',
          ],
        },
      ],

      // Playwright tag rules
      'playwright/valid-test-tags': ['error', { allowedTags: ALLOWED_TAGS }],
      'no-restricted-syntax': [
        'error',
        {
          selector:
            "CallExpression:matches([callee.name='test'], [callee.object.name='test']) ObjectExpression > Property[key.name='tag'] > ArrayExpression:has(Literal[value='@P1']):has(Literal[value='@P2'])",
          message:
            '⚠️ Multiple priority tags detected (@P1 and @P2). A test cannot have more than one priority tag.',
        },
        {
          selector:
            "CallExpression:matches([callee.name='test'], [callee.object.name='test']) > Literal[value=/@P1.*@P2|@P2.*@P1/]",
          message:
            '⚠️ Multiple priority tags detected (@P1 and @P2 in title). A test cannot have more than one priority tag.',
        },
      ],
    },
    settings: {
      playwright: {
        messages: {
          // Focus & Skip checks
          noFocusedTest:
            '⚠️ Do not commit "test.only". Remove focused test annotations before pushing to prevent skipping the rest of the test suite in CI.',
          noSkippedTest:
            '⚠️ Do not commit "test.skip" or "test.fixme". Remove skip annotations before pushing or link to an open issue tracking the fix.',

          // Flakiness, Delays & Waiting checks
          missingPlaywrightAwait:
            '⚠️ Async Playwright API call "{{name}}" must be awaited or returned to avoid unhandled promises and race conditions.',
          noWaitForTimeout:
            '⚠️ Avoid using "page.waitForTimeout()". Hardcoded delays cause flaky tests; use web-first auto-retrying assertions or explicit locator waits instead.',
          noPagePause:
            '⚠️ Remove "page.pause()" before committing code. Debugging pauses block automated headless execution in CI pipelines.',
          noWaitForNavigation:
            '⚠️ Avoid "page.waitForNavigation()". Playwright locators and web-first assertions automatically wait for page navigation to settle.',
          noWaitForSelector:
            '⚠️ Avoid "page.waitForSelector()". Prefer web-first assertions like "await expect(locator).toBeVisible()".',
          noNetworkidle:
            '⚠️ Avoid using "networkidle". Background network calls or telemetry can cause unexpected timeouts; wait for specific responses or DOM elements instead.',

          // Locators & Actionability
          noElementHandle:
            '⚠️ Avoid using ElementHandles (page.$ / page.$$). Use Playwright Locators (page.locator / getByRole) which feature automatic waiting and auto-retries.',
          noEval:
            '⚠️ Avoid using "page.$eval()" or "page.$$eval()". Use Playwright Locators and locator assertions or evaluate handles instead.',
          noForceOption:
            '⚠️ Avoid using "{ force: true }". Resolve underlying UI actionability or overlay issues instead of bypassing Playwright checks.',

          // Assertion & Logic checks
          conditionalExpect:
            '⚠️ Avoid calling "expect()" conditionally inside branch blocks. Flaky tests occur when assertions are silently skipped.',
          conditionalInTest:
            '⚠️ Avoid conditional logic (if/switch statements) in test blocks. Keep tests deterministic and handle variations via test setup.',
          expectInFloatingPromise:
            '⚠️ Floating promise detected in assertion chain. Ensure the promise containing "expect()" is properly awaited or returned.',

          // Title & Tag validation
          emptyTitle:
            '⚠️ Test or describe titles must not be empty. Provide a descriptive title describing the test scenario.',
          accidentalSpace:
            '⚠️ Test or describe titles must not contain leading or trailing whitespace.',
          unknownTag: `⚠️ Invalid tag "{{tag}}" detected. Please use allowed tags: ${ALLOWED_TAGS.map((t) => `'${t}'`).join(', ')}`,
        },
      },
    },
  },

  // Prettier config to turn off formatting rules that conflict with Prettier
  eslintConfigPrettier,
]);

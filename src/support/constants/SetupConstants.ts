export const SetupConstants = {
  NEVER: 'never',
  HTML_REPORT_TITLE: 'Playwright Test Automation Report',
  RETAIN_ON_FAILURE: 'retain-on-failure',
  ONLY_ON_FAILURE: 'only-on-failure',
  LOGGER_LINE_SEPARATOR:
    '------------------------------------------------------------------------------',
  INFO: 'info',
  DEBUG: 'debug',
  WARN: 'warn',
  ERROR: 'error',
  TEST_TIMEOUT: 10 * 60 * 1000,
} as const;

export const Browsers = {
  CHROMIUM: 'chromium',
  FIREFOX: 'firefox',
  WEBKIT: 'webkit',
  MOBILE_CHROME: 'mobile_chrome',
  MOBILE_SAFARI: 'mobile_safari',
} as const;

export type Browsers = (typeof Browsers)[keyof typeof Browsers];

export const Environment = {
  DEV: 'dev',
  QA: 'qa',
  STAGE: 'stage',
  PROD: 'prod',
  LOCAL: 'local',
} as const;

export type Environment = (typeof Environment)[keyof typeof Environment];

export const LogLevel = {
  DEBUG: 'debug',
  INFO: 'info',
  WARN: 'warn',
  ERROR: 'error',
} as const;

export type LogLevel = (typeof LogLevel)[keyof typeof LogLevel];

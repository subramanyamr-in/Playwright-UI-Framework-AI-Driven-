import {
  devices,
  type ReporterDescription,
  type PlaywrightTestConfig,
  type Project,
} from '@playwright/test';
import { Browsers, PathConstants, SetupConstants } from '@constants';
import path from 'path';
import fs from 'fs';
import { z } from 'zod';

export type DeviceDescriptor = (typeof devices)[string];

/**
 * Mapping of supported browser tokens to Playwright device definitions and engines.
 */
export const BROWSER_MAP: Record<
  Browsers,
  { device: DeviceDescriptor; engine: 'chromium' | 'firefox' | 'webkit' }
> = {
  [Browsers.CHROMIUM]: { device: devices['Desktop Chrome'], engine: 'chromium' },
  [Browsers.FIREFOX]: { device: devices['Desktop Firefox'], engine: 'firefox' },
  [Browsers.WEBKIT]: { device: devices['Desktop Safari'], engine: 'webkit' },
  [Browsers.MOBILE_CHROME]: { device: devices['Pixel 7'], engine: 'chromium' },
  [Browsers.MOBILE_SAFARI]: { device: devices['iPhone 14'], engine: 'webkit' },
};

/**
 * Helper class for Playwright configuration management.
 * Encapsulates lower-level environment checks, parsing logic, reporter builders,
 * and test options resolution for improved readability and modularity.
 */
export class PlaywrightConfigHelper {
  // ============================================================================
  // Environment & Execution Flags
  // ============================================================================

  /**
   * Checks if tests should run in fully parallel mode.
   * @returns `true` if `FULLY_PARALLEL` environment variable is set to `'true'`.
   */
  static isFullyParallel(): boolean {
    return process.env.FULLY_PARALLEL === 'true';
  }

  /**
   * Checks if the test execution is running inside a Continuous Integration (CI) environment.
   * @returns `true` if `CI` environment variable is set to `'true'`.
   */
  static isCI(): boolean {
    return process.env.CI === 'true';
  }

  /**
   * Calculates the number of retry attempts for failed tests based on CI state.
   * @returns `2` in CI environments by default, or `0` locally unless overridden.
   */
  static getRetries(): number {
    return this.parseNumber(process.env.CI ? '2' : '0', 0);
  }

  /**
   * Calculates the number of worker threads for test execution.
   * @returns `1` worker in CI mode, or the configured `WORKERS` env value (default `4`).
   */
  static getWorkers(): number {
    return this.isCI() ? 1 : this.parseNumber(process.env.WORKERS, 4);
  }

  /**
   * Checks if ordered test discovery mode is enabled.
   * @returns `true` if `ORDERED_DISCOVERY` environment variable is set to `'true'`.
   */
  static isOrderedDiscovery(): boolean {
    return process.env.ORDERED_DISCOVERY === 'true';
  }

  /**
   * Checks if ordered test execution mode is enabled.
   * @returns `true` if `ORDERED_RUN` environment variable is set to `'true'`.
   */
  static isOrderedRun(): boolean {
    return process.env.ORDERED_RUN === 'true';
  }

  /**
   * Determines whether tests should run in headless mode.
   * @returns `true` unless `HEADLESS` environment variable is explicitly set to `'false'`.
   */
  static isHeadless(): boolean {
    return process.env.HEADLESS !== 'false';
  }

  // ============================================================================
  // Reporting & Path Utilities
  // ============================================================================

  /**
   * Default reporter configuration including List, HTML, JUnit, and JSON reporters.
   */
  static getDefaultReporters(): ReporterDescription[] {
    return [
      ['list'],
      [path.resolve(process.cwd(), 'src/helper/reporting/CustomReporterConfig.ts')],
      [
        'html',
        {
          open: SetupConstants.NEVER,
          title: SetupConstants.HTML_REPORT_TITLE,
          outputFolder: this.getReportPath(PathConstants.HTML_REPORTS_PATH),
          noSnippets: true,
        },
      ],
      ['junit', { outputFile: this.getReportPath(PathConstants.JUNIT_REPORTS_PATH) }],
      ['json', { outputFile: this.getReportPath(PathConstants.JSON_REPORTS_PATH) }],
      [
        'allure-playwright',
        {
          detail: true,
          resultsDir: this.getReportPath(PathConstants.ALLURE_RESULTS_PATH),
          suiteTitle: true,
          environmentInfo: {
            Framework: 'Playwright TypeScript',
            NodeVersion: process.version,
            Platform: process.platform,
          },
        },
      ],
    ];
  }

  /**
   * Reporter configuration used for ordered discovery mode.
   */
  static getOrderedDiscoveryReporters(): ReporterDescription[] {
    return [
      [
        'json',
        {
          outputFile:
            process.env.ORDERED_DISCOVERY_OUTPUT_FILE ||
            this.getReportPath(PathConstants.ORDERED_RESULTS_PATH, 'discovery.json'),
        },
      ],
    ];
  }

  /**
   * Reporter configuration used for ordered run execution.
   */
  static getOrderedRunReporters(): ReporterDescription[] {
    return [
      ['list'],
      [
        'blob',
        {
          outputDir:
            process.env.ORDERED_BLOB_OUTPUT_DIR ||
            this.getReportPath(PathConstants.BLOB_REPORTS_PATH),
          fileName: process.env.ORDERED_BLOB_FILE_NAME || 'ordered-run.zip',
        },
      ],
      [
        'json',
        {
          outputFile:
            process.env.ORDERED_BUCKET_JSON_OUTPUT_FILE ||
            this.getReportPath(PathConstants.ORDERED_RESULTS_PATH, 'ordered-run.json'),
        },
      ],
    ];
  }

  /**
   * Resolves active Playwright reporters based on ordered discovery/run execution flags.
   */
  static getReporters(): ReporterDescription[] {
    if (this.isOrderedDiscovery()) {
      return this.getOrderedDiscoveryReporters();
    }
    if (this.isOrderedRun()) {
      return this.getOrderedRunReporters();
    }

    return this.getDefaultReporters();
  }

  /**
   * Retrieves or initializes the root directory for test reports.
   * Generates a timestamped path under `./reports/` if `REPORT_ROOT` is not explicitly defined.
   * @returns The resolved absolute path for report outputs.
   */
  static getReportRoot(): string {
    if (!process.env.REPORT_ROOT) {
      const timestamp = new Date()
        .toISOString()
        .replace(/[:.]/g, '-')
        .replace('T', '_')
        .slice(0, 19);
      process.env.REPORT_ROOT = path.join(process.cwd(), 'reports', timestamp);
    }
    return process.env.REPORT_ROOT;
  }

  /**
   * Constructs a full report path by joining segments with the report root directory.
   * @param segments Sub-directories or file names to combine with the report root.
   * @returns The resolved report path.
   */
  static getReportPath(...segments: string[]): string {
    return path.join(this.getReportRoot(), ...segments);
  }

  // ============================================================================
  // Test Options & Projects Setup
  // ============================================================================

  /**
   * Generates global Playwright `use` configuration options.
   * @returns Playwright test `use` configuration object.
   */
  static getUseOptions(): PlaywrightTestConfig['use'] {
    return {
      baseURL: this.getUiBaseUrl(),
      headless: this.isHeadless(),
      viewport: { width: 1440, height: 900 },
      ignoreHTTPSErrors: true,
      screenshot: SetupConstants.ONLY_ON_FAILURE as 'only-on-failure',
      video: SetupConstants.RETAIN_ON_FAILURE as 'retain-on-failure',
      trace: SetupConstants.RETAIN_ON_FAILURE as 'retain-on-failure',
      storageState: this.getStorageStatePath(),
    };
  }

  /**
   * Resolves target Playwright projects based on the `BROWSER` environment variable.
   * Falls back to a multi-browser matrix (Chromium, Firefox, WebKit) if unspecified or invalid.
   * @returns Array of configured Playwright project definitions.
   */
  static getProjects(): Project[] {
    const configuredBrowser =
      (process.env['BROWSER']?.trim().toLowerCase() as Browsers) || Browsers.CHROMIUM;

    const matchedConfig = BROWSER_MAP[configuredBrowser];
    if (matchedConfig) {
      return [
        {
          name: configuredBrowser,
          use: { ...matchedConfig.device },
        },
      ];
    }

    const chromiumDevice = BROWSER_MAP[Browsers.CHROMIUM]?.device;
    const firefoxDevice = BROWSER_MAP[Browsers.FIREFOX]?.device;
    const webkitDevice = BROWSER_MAP[Browsers.WEBKIT]?.device;

    return [
      {
        name: Browsers.CHROMIUM,
        use: { ...chromiumDevice },
      },
      {
        name: Browsers.FIREFOX,
        use: { ...firefoxDevice },
      },
      {
        name: Browsers.WEBKIT,
        use: { ...webkitDevice },
      },
    ];
  }

  // ============================================================================
  // Validation & Parsing Utilities
  // ============================================================================

  /**
   * Safely parses a string value into a non-negative finite number with fallback support.
   * @param value The raw string value to parse.
   * @param fallback The default numeric value to return if parsing fails.
   * @returns The parsed number or the fallback.
   */
  static parseNumber(value: string | undefined, fallback: number): number {
    const parsedValue = Number(value);
    return Number.isFinite(parsedValue) && parsedValue >= 0 ? parsedValue : fallback;
  }

  /**
   * Validates and returns a URL from environment variables.
   * @param key Environment variable key containing the URL.
   * @param friendlyName Human-readable description used for error messages.
   * @throws Error if the environment variable value is missing or invalid.
   * @returns Sanitized URL string without trailing slashes.
   */
  static parseUrl(key: string, friendlyName: string): string {
    let val = process.env[key]?.trim();
    if (val) {
      val = val.replace(/^["']+|["']+$/g, '').trim();
    }
    if (val && z.string().url().safeParse(val).success) {
      return val.replace(/\/+$/, '');
    }
    throw new Error(`[Config Error]: Please provide a valid ${friendlyName}`);
  }

  /**
   * Gets the target UI base URL from `UI_BASE_URL` env variable.
   * @returns Sanitized UI base URL string.
   */
  static getUiBaseUrl(): string {
    return this.parseUrl('UI_BASE_URL', 'UI Base URL');
  }

  /**
   * Validates an environment variable value against a list of allowed enum values.
   * @param key Environment variable key to check.
   * @param allowed Array of allowed string options.
   * @param fallback Default value if key is omitted or empty.
   * @throws Error if the configured value is not among the allowed options.
   * @returns The validated enum string.
   */
  static parseEnum<T extends string>(key: string, allowed: readonly T[], fallback: T): T {
    const val = process.env[key]?.trim().toLowerCase();
    const res = z.enum(allowed as [T, ...T[]]).safeParse(val || fallback);
    if (res.success) return res.data;
    throw new Error(
      `[Config Error]: Invalid ${key} configured: "${process.env[key]}". Supported options: ${allowed.join(', ')}`
    );
  }

  // ============================================================================
  // Authentication & State File Helpers
  // ============================================================================

  /**
   * Resolves the storage state path for authenticated session reuse if the state file exists.
   * @returns The absolute storage state path if found on disk, otherwise `undefined`.
   */
  static getStorageStatePath(): string | undefined {
    const authPath = path.resolve(process.cwd(), PathConstants.STORAGE_STATE_PATH);
    return fs.existsSync(authPath) ? authPath : undefined;
  }
}

import {
  type ReporterDescription,
  type PlaywrightTestConfig,
  type Project,
} from '@playwright/test';
import { PathConstants } from '@constants';
import { PlaywrightConfigHelper } from './PlaywrightConfigHelper.js';

/**
 * Primary manager class for constructing Playwright test configuration components.
 * Consumes helper utilities directly from {@link PlaywrightConfigHelper}.
 */
export class PlaywrightConfigManager {
  /** Root directory containing tests. */
  static readonly TEST_DIR = PathConstants.TEST_DIR;

  /** Path to global setup module. */
  static readonly GLOBAL_SETUP_PATH = PathConstants.GLOBAL_SETUP_PATH;

  /** Path to global teardown module. */
  static readonly GLOBAL_TEARDOWN_PATH = PathConstants.GLOBAL_TEARDOWN_PATH;

  // ============================================================================
  // Environment & Execution Controls
  // ============================================================================

  /** Checks if tests should execute fully in parallel. */
  static isFullyParallel(): boolean {
    return PlaywrightConfigHelper.isFullyParallel();
  }

  /** Checks if test execution is running in a Continuous Integration (CI) environment. */
  static isCI(): boolean {
    return PlaywrightConfigHelper.isCI();
  }

  /** Gets configured retry attempts for failed tests. */
  static getRetries(): number {
    return PlaywrightConfigHelper.getRetries();
  }

  /** Gets worker process count for test runs. */
  static getWorkers(): number {
    return PlaywrightConfigHelper.getWorkers();
  }

  // ============================================================================
  // Reporter & Options Generators
  // ============================================================================

  /** Resolves configured Playwright test reporters. */
  static getReporters(): ReporterDescription[] {
    return PlaywrightConfigHelper.getReporters();
  }

  /** Builds Playwright `use` options (baseURL, browser state, screenshot settings). */
  static getUseOptions(): PlaywrightTestConfig['use'] {
    return PlaywrightConfigHelper.getUseOptions();
  }

  /** Resolves targeted browser projects for execution. */
  static getProjects(): Project[] {
    return PlaywrightConfigHelper.getProjects();
  }
}

import { defineConfig } from '@playwright/test';
import { PlaywrightConfigManager } from '@playwright-config-manager';

export default defineConfig({
  testDir: PlaywrightConfigManager.TEST_DIR,
  fullyParallel: PlaywrightConfigManager.isFullyParallel(),
  forbidOnly: PlaywrightConfigManager.isCI(),
  retries: PlaywrightConfigManager.getRetries(),
  workers: PlaywrightConfigManager.getWorkers(),
  reporter: PlaywrightConfigManager.getReporters(),
  use: PlaywrightConfigManager.getUseOptions(),
  projects: PlaywrightConfigManager.getProjects(),
});

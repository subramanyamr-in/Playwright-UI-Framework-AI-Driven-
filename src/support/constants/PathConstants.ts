// const FOLDER_REPORTS = 'reports';

export const PathConstants = {
  // Directory & Folder Paths
  TEST_DIR: './tests',
  GLOBAL_SETUP_PATH: './src/config/global/global-setup.ts',
  GLOBAL_TEARDOWN_PATH: './src/config/global/global-teardown.ts',
  // FOLDER_ARTIFACTS: 'artifacts',
  // FOLDER_DOWNLOAD: `${FOLDER_REPORTS}/downloads`,
  // FOLDER_REPORTS,
  // FOLDER_REPORTS_BASE: `${FOLDER_REPORTS}/${new Date().toISOString().replace(/[:.]/g, '-').replace('T', '_').slice(0, 19)}`,
  // FOLDER_SCREENSHOTS: './screenshots/',
  // FOLDER_TESTS: './tests',
  // FOLDER_VIDEOS: './videos/',

  // Log Paths
  LOG_FOLDER_PATH: 'logFiles',

  // Report & Result Paths
  HTML_REPORTS_PATH: 'html',
  JSON_REPORTS_PATH: 'results/json-results.json',
  JUNIT_REPORTS_PATH: 'results/junit-results.xml',
  ORDERED_RESULTS_PATH: 'ordered-results',
  BLOB_REPORTS_PATH: 'blob-report',
  STORAGE_STATE_PATH: 'auth/storageState.json',
  // ALLURE_REPORTS_PATH: 'allure-results',
  // ORDERED_SUMMARY_HTML_PATH: 'ordered-summary.html',
  // ORDERED_SUMMARY_JSON_PATH: 'ordered-summary.json',
} as const;

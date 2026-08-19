import path from 'path';

export class FlakyTestConstants {
  /** Root directory for master history file (retained across runs) */
  static get MASTER_HISTORY_FILE(): string {
    return path.join(process.cwd(), 'reports', 'flaky-history.json');
  }

  /** Current run report root directory (reports/<timestamp>/flaky-report) */
  static get FLAKY_ROOT(): string {
    if (process.env.REPORT_ROOT) {
      return path.join(process.env.REPORT_ROOT, 'flaky-report');
    }
    return path.join(process.cwd(), 'reports', 'flaky-report');
  }

  static get FLAKY_HISTORY_FILE(): string {
    return path.join(this.FLAKY_ROOT, 'flaky-history.json');
  }

  static get FLAKY_REPORT_HTML(): string {
    return path.join(this.FLAKY_ROOT, 'flaky-report.html');
  }

  static get FLAKY_SUMMARY_JSON(): string {
    return path.join(this.FLAKY_ROOT, 'flaky-summary.json');
  }

  static createRunFolderName(date: Date = new Date()): string {
    return date.toISOString().replace(/[:.]/g, '-').replace('T', '_').replace('Z', '');
  }

  static getRunFolder(runFolderName: string): string {
    return path.join(this.FLAKY_ROOT, runFolderName);
  }

  static getRunSummaryFile(runFolderName: string): string {
    return path.join(this.getRunFolder(runFolderName), 'flaky-summary.json');
  }

  static getRunReportHtml(runFolderName: string): string {
    return path.join(this.getRunFolder(runFolderName), 'flaky-report.html');
  }

  // ─── Thresholds ───────────────────────────────────────────────────────────

  // How many past runs to keep per test in history
  static readonly MAX_RUNS_PER_TEST = 20;

  // Minimum runs before a test can be classified as flaky
  // Prevents a single retry from immediately flagging a new test
  static readonly MIN_RUNS_TO_CLASSIFY = 1;

  // >= 40% flaky rate = HIGH risk
  static readonly HIGH_FLAKY_THRESHOLD = 0.4;

  // >= 20% flaky rate = MEDIUM risk
  static readonly MED_FLAKY_THRESHOLD = 0.2;
}

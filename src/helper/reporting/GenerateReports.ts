import { exec, execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { Logger } from '@logger';

export class GenerateReports {
  private static readonly REPORT_ROOT = path.resolve(process.cwd(), 'reports');

  private static openFile(filePath: string): void {
    const normalizedPath = path.resolve(filePath);
    const command =
      process.platform === 'darwin'
        ? `open "${normalizedPath}"`
        : process.platform === 'win32'
          ? `start "" "${normalizedPath}"`
          : `xdg-open "${normalizedPath}"`;

    exec(command, (error, stdout, stderr) => {
      if (error) {
        Logger.error(`Failed to open file: ${error.message}`);
        return;
      }
      if (stderr) {
        Logger.error(stderr);
        return;
      }
      Logger.info(stdout);
    });
  }

  private static getCommandEnv(): NodeJS.ProcessEnv {
    const env = { ...process.env };
    const configuredJavaHome = env.JAVA_HOME;

    if (configuredJavaHome && fs.existsSync(configuredJavaHome)) {
      return env;
    }

    try {
      if (process.platform === 'darwin') {
        const resolvedJavaHome = execSync('/usr/libexec/java_home', {
          encoding: 'utf8',
          stdio: ['ignore', 'pipe', 'ignore'],
        }).trim();

        if (resolvedJavaHome) {
          env.JAVA_HOME = resolvedJavaHome;
        }
      }
    } catch {
      delete env.JAVA_HOME;
    }

    return env;
  }

  /**
   * Finds the most recent timestamped run folder under /reports.
   */
  public static getLatestRunFolder(): string {
    const root = this.REPORT_ROOT;

    if (fs.existsSync(root)) {
      const folders = fs
        .readdirSync(root)
        .filter((name) => /^\d{4}-\d{2}-\d{2}_\d{2}-\d{2}-\d{2}$/.test(name))
        .map((name) => path.join(root, name));

      if (folders.length > 0) {
        folders.sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);
        return folders[0]!;
      }
    }

    const fallbackPath = path.resolve(process.cwd(), 'reports');
    return fallbackPath;
  }

  /**
   * Opens the Playwright HTML report for the latest run.
   */
  public static openHtmlReport(): void {
    const runPath = this.getLatestRunFolder();
    const htmlPath = path.join(runPath, 'html');

    if (!fs.existsSync(htmlPath)) {
      throw new Error(`HTML report not found at ${htmlPath}`);
    }

    const command = `npx playwright show-report "${htmlPath}"`;

    exec(command, (error, stdout, stderr) => {
      if (error) {
        Logger.error(`Failed to open HTML report: ${error.message}`);
        return;
      }
      if (stderr) {
        Logger.error(stderr);
        return;
      }
      Logger.info(stdout);
    });
  }

  /**
   * Opens the latest Flaky Test HTML report.
   */
  public static openFlakyReport(): void {
    const runPath = this.getLatestRunFolder();
    const flakyPath = path.join(runPath, 'flaky-report', 'flaky-report.html');

    if (fs.existsSync(flakyPath)) {
      this.openFile(flakyPath);
      return;
    }

    const rootFlakyPath = path.resolve(process.cwd(), 'flaky-report', 'flaky-report.html');
    if (fs.existsSync(rootFlakyPath)) {
      this.openFile(rootFlakyPath);
      return;
    }

    throw new Error(`Flaky report not found at ${flakyPath}`);
  }

  /**
   * Generates Allure report for the latest run.
   * If open=true, it will also open the report.
   */
  public static generateAllureReport(open = false): void {
    const runPath = this.getLatestRunFolder();
    const resultsPath = path.join(runPath, 'allure-results');
    const reportPath = path.join(runPath, 'allure-report');
    const title = process.env.REPORT_TITLE || 'Automation Test Report';

    if (!fs.existsSync(resultsPath)) {
      Logger.error(`Allure results directory not found at ${resultsPath}. Please run tests first.`);
      return;
    }

    let command = `npx allure generate "${resultsPath}" --name "${title}" -o "${reportPath}" --clean`;

    if (open) {
      command += ` && npx allure open "${reportPath}"`;
    }

    exec(command, { env: this.getCommandEnv() }, (error, stdout, stderr) => {
      if (error) {
        Logger.error(`Allure generation failed: ${error.message}`);
        return;
      }
      if (stderr) {
        Logger.error(stderr);
      }
      if (stdout) {
        Logger.info(stdout);
      }
    });
  }
}

// CLI entry point
const mode = process.argv[2];

if (mode === 'html') {
  GenerateReports.openHtmlReport();
} else if (mode === 'flaky') {
  GenerateReports.openFlakyReport();
} else if (mode === 'allure') {
  const open = process.argv.includes('--open');
  GenerateReports.generateAllureReport(open);
}

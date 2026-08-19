import type {
  Reporter,
  FullConfig,
  Suite,
  FullResult,
  TestCase,
  TestResult,
  TestError,
} from '@playwright/test/reporter';
import { Logger } from '@logger';
import { PathConstants } from '@constants';
import fs from 'fs';
import path from 'path';
import {
  FlakyTestStore,
  FlakyTestAnalyser,
  FlakyTestHtmlReport,
  FlakyTestConstants,
  type TestRun,
  type FlakySummary,
} from './flakyTracker/index.js';

let totalTests = 0;
let currentTest = 1;
let suiteStartTime: string, suiteEndTime: string;

const getFormattedTime = () => new Date().toISOString();
const ciPerspective = process.env.CI === 'true';

const roundSeconds = (seconds: number) => Math.round(seconds);

const formatDuration = (value: number, unit: string) => {
  return `${value} ${value !== 1 ? unit + 's' : unit}`;
};

const getDuration = (startTime: string, endTime: string) => {
  const firstDateInSeconds = new Date(startTime).getTime() / 1000;
  const secondDateInSeconds = new Date(endTime).getTime() / 1000;
  const differenceInSeconds = roundSeconds(firstDateInSeconds - secondDateInSeconds);

  if (differenceInSeconds < 60) {
    return formatDuration(differenceInSeconds, 'second');
  } else if (differenceInSeconds < 3600) {
    const minutes = Math.floor(differenceInSeconds / 60);
    const seconds = differenceInSeconds % 60;
    return `${formatDuration(minutes, 'minute')} ${formatDuration(seconds, 'second')}`;
  } else {
    const hours = Math.floor(differenceInSeconds / 3600);
    const remainingSeconds = differenceInSeconds % 3600;
    const minutes = Math.floor(remainingSeconds / 60);
    const seconds = remainingSeconds % 60;
    return `${formatDuration(hours, 'hour')} ${formatDuration(minutes, 'minute')} ${formatDuration(seconds, 'second')}`;
  }
};

export default class CustomReporterConfig implements Reporter {
  private store = new FlakyTestStore();

  /**
   * In-memory accumulator for the CURRENT run only.
   * Key = testKey. Value = all attempts seen in this run.
   */
  private currentRunAttempts = new Map<
    string,
    {
      testTitle: string;
      testFile: string;
      attempts: Array<{
        status: string;
        retry: number;
        durationMs: number;
        errorMessage?: string;
      }>;
    }
  >();

  private getTestTitle(test: TestCase): string {
    const titleParts = test.titlePath();
    // titleParts[0] is root, titleParts[1] is project name, titleParts[2] is file path
    if (titleParts.length > 3) {
      return titleParts.slice(3).join(' › ');
    }
    return test.title;
  }

  private getTestKey(testFile: string, testTitle: string): string {
    return `${testFile}::${testTitle}`;
  }

  onBegin(_config: FullConfig, suite: Suite): void {
    suiteStartTime = getFormattedTime();
    totalTests = suite.allTests().length;
    currentTest = 1;

    this.store.load();
    this.currentRunAttempts.clear();

    Logger.info(`Starting test run with ${totalTests} tests`);
  }

  onTestBegin(test: TestCase): void {
    Logger.info(`Test ${currentTest} of ${totalTests} - ${test.parent.title}`);
    Logger.info(`Test Case Started: ${test.title}`);
  }

  onTestEnd(test: TestCase, result: TestResult): void {
    let errorMessage: string | undefined = undefined;

    const testTitle = this.getTestTitle(test);
    const testFile = path.relative(process.cwd(), test.location.file);
    const testKey = this.getTestKey(testFile, testTitle);

    if (!this.currentRunAttempts.has(testKey)) {
      this.currentRunAttempts.set(testKey, { testTitle, testFile, attempts: [] });
    }

    const firstErrLine = result.error?.message?.split('\n')[0];
    const entry = this.currentRunAttempts.get(testKey)!;
    entry.attempts.push({
      status: result.status,
      retry: result.retry,
      durationMs: result.duration,
      errorMessage: firstErrLine,
    });

    // Check if test is Flaky (Passed after initial failure/retry)
    const isFlaky =
      test.outcome() === 'flaky' ||
      (result.status === 'passed' && result.retry > 0) ||
      (result.status === 'passed' && test.results.some((r) => r.status === 'failed'));

    if (isFlaky) {
      Logger.warn(
        `⚠️ FLAKY TEST DETECTED: "${test.title}" (Passed on retry attempt ${result.retry})`
      );
    }

    if (result.status === 'passed') {
      Logger.info(`Test Case Passed: ${test.title}`);
    } else if (result.status === 'skipped') {
      Logger.info(`Test Case Skipped: ${test.title}`);
    } else if (result.status === 'failed' && result.error) {
      errorMessage = result.error?.message?.toString();
      Logger.error(`Test Case Failed: ${test.title}\nWith error message: ${errorMessage}`);
    }

    const execTimeInSeconds = result.duration / 1000;
    const data = {
      date: getFormattedTime(),
      test: test.title,
      status: result.status,
      isFlaky,
      executionTime: `${execTimeInSeconds} seconds`,
      ...(errorMessage && { errors: errorMessage }),
    };

    Logger.info(`Test Execution Completed: ${JSON.stringify(data, null, 2)}`);

    const ciRetries = process.env.CI_RETRIES ? +process.env.CI_RETRIES : 1;
    if (ciPerspective && (result.status === 'passed' || result.retry === ciRetries)) {
      currentTest++;
    }
    if (!ciPerspective) {
      currentTest++;
    }
  }

  onEnd(result: FullResult): void | Promise<void> {
    suiteEndTime = getFormattedTime();
    Logger.info(`Final execution status: ${result.status}`);
    Logger.info(`Overall run duration: ${getDuration(suiteEndTime, suiteStartTime)}`);

    this.processRunResultsAndGenerateReport();
  }

  onError(error: TestError): void {
    Logger.error(`Error Details: ${error?.message}`);
  }

  async onExit(): Promise<void> {
    await clearReports(5);
    await clearLogs(5);
  }

  /**
   * Process all test attempts, persist history, analyze reliability, and generate HTML & JSON reports
   */
  private processRunResultsAndGenerateReport(): void {
    const now = getFormattedTime();

    // ── Process each test seen in this run ──────────────────────────────────
    for (const [testKey, { testTitle, testFile, attempts }] of this.currentRunAttempts) {
      attempts.sort((a, b) => a.retry - b.retry);
      const finalAttempt = attempts[attempts.length - 1]!;

      const hadFailure = attempts.some((a) => a.status === 'failed' || a.status === 'timedOut');
      const eventuallyPassed = finalAttempt.status === 'passed';
      const isFlaky = hadFailure && eventuallyPassed && attempts.length > 1;

      if (isFlaky) {
        // Record failed attempt(s)
        for (const attempt of attempts.filter((a) => a.status !== 'passed')) {
          const run: TestRun = {
            date: now,
            status: attempt.status,
            retry: attempt.retry,
            durationMs: attempt.durationMs,
            errorMessage: attempt.errorMessage,
          };
          this.store.record(testKey, testTitle, testFile, run, true);
        }
        // Also record the passing attempt
        const passingAttempt = attempts.find((a) => a.status === 'passed')!;
        this.store.record(
          testKey,
          testTitle,
          testFile,
          {
            date: now,
            status: 'passed',
            retry: passingAttempt.retry,
            durationMs: passingAttempt.durationMs,
          },
          false
        );
      } else {
        // Not flaky — just record final outcome
        const run: TestRun = {
          date: now,
          status: finalAttempt.status,
          retry: finalAttempt.retry,
          durationMs: finalAttempt.durationMs,
          errorMessage: finalAttempt.errorMessage,
        };
        this.store.record(testKey, testTitle, testFile, run, false);
      }
    }

    // ── Save rolling history ────────────────────────────────────────────────
    this.store.save();

    // ── Build summary & report HTML ─────────────────────────────────────────
    const summary = FlakyTestAnalyser.buildSummary(this.store.getAll());
    const htmlContent = FlakyTestHtmlReport.generate(summary);

    // ── Write flaky summary & report HTML to reports/<timestamp>/flaky-report ──
    fs.mkdirSync(FlakyTestConstants.FLAKY_ROOT, { recursive: true });
    fs.writeFileSync(
      FlakyTestConstants.FLAKY_SUMMARY_JSON,
      JSON.stringify(summary, null, 2),
      'utf-8'
    );
    fs.writeFileSync(FlakyTestConstants.FLAKY_REPORT_HTML, htmlContent, 'utf-8');

    Logger.info(`Flaky tests detected during run: ${summary.flakyTests}`);
    Logger.info(`Flaky Tracker HTML Report generated: ${FlakyTestConstants.FLAKY_REPORT_HTML}`);

    // ── Print formatted terminal summary ─────────────────────────────────────
    this.printTerminalSummary(summary);
  }

  private printTerminalSummary(summary: FlakySummary): void {
    const line = '═'.repeat(58);
    const thin = '─'.repeat(58);

    console.log(`\n${line}`);
    console.log('   📊 TEST FLAKINESS & RELIABILITY SUMMARY');
    console.log(line);
    console.log(`  Tests tracked : ${summary.totalTests}`);
    console.log(`  Stable        : ${summary.stableTests}`);
    console.log(`  Flaky         : ${summary.flakyTests}`);
    console.log(thin);

    const flaky = summary.results.filter((r) => r.riskLevel !== 'STABLE');

    if (flaky.length === 0) {
      console.log('  ✅ No flaky tests detected. All tests are stable.');
    } else {
      console.log('');
      const byRisk: Record<string, typeof flaky> = { HIGH: [], MEDIUM: [], LOW: [] };
      flaky.forEach((r) => {
        if (byRisk[r.riskLevel]) byRisk[r.riskLevel]!.push(r);
      });

      if (byRisk.HIGH!.length > 0) {
        console.log('  🔴 HIGH RISK:');
        byRisk.HIGH!.forEach((r) => console.log(`     [${r.flakyRateLabel}] ${r.testTitle}`));
        console.log('');
      }
      if (byRisk.MEDIUM!.length > 0) {
        console.log('  🟠 MEDIUM RISK:');
        byRisk.MEDIUM!.forEach((r) => console.log(`     [${r.flakyRateLabel}] ${r.testTitle}`));
        console.log('');
      }
      if (byRisk.LOW!.length > 0) {
        console.log('  🟡 LOW RISK:');
        byRisk.LOW!.forEach((r) => console.log(`     [${r.flakyRateLabel}] ${r.testTitle}`));
        console.log('');
      }
    }

    console.log(thin);
    const relReportPath = path.relative(process.cwd(), FlakyTestConstants.FLAKY_ROOT);
    console.log(`  Reports saved to: ${relReportPath}/`);
    console.log(`  ├─ flaky-history.json  (rolling history across runs)`);
    console.log(`  ├─ flaky-summary.json  (latest run summary)`);
    console.log(`  └─ flaky-report.html   (latest HTML report)`);
    console.log(`${line}\n`);
  }
}

/**
 * Deletes old report folders, retaining the most recent ones up to the specified limit.
 */
async function clearReports(max: number): Promise<void> {
  const reportsDir = path.resolve(process.cwd(), PathConstants.FOLDER_REPORTS);
  if (!fs.existsSync(reportsDir)) return;

  const folderNameRegex = /^\d{4}-\d{2}-\d{2}_\d{2}-\d{2}-\d{2}$/;

  const folders = fs
    .readdirSync(reportsDir)
    .filter((name) => {
      const fullPath = path.join(reportsDir, name);
      return fs.statSync(fullPath).isDirectory() && folderNameRegex.test(name);
    })
    .sort((a, b) => {
      return new Date(a.replace('_', 'T')).getTime() - new Date(b.replace('_', 'T')).getTime();
    });

  const foldersToDelete = folders.length > max ? folders.slice(0, folders.length - max) : [];

  foldersToDelete.forEach((folder) => {
    const fullPath = path.join(reportsDir, folder);
    fs.rmSync(fullPath, { recursive: true, force: true });
    Logger.info(`Deleted Old Report Folder: ${folder}`);
  });
}

/**
 * Deletes old log files, grouping by timestamp and keeping only recent entries.
 */
async function clearLogs(max: number): Promise<void> {
  const logsDir = path.resolve(process.cwd(), PathConstants.LOG_FOLDER_PATH);
  if (!fs.existsSync(logsDir)) return;

  const logNameRegex = /^log_(\d{4}-\d{2}-\d{2}_\d{2}-\d{2}-\d{2})_worker-\d+\.log$/;
  const logFiles = fs
    .readdirSync(logsDir)
    .filter((file) => logNameRegex.test(file))
    .sort((a, b) => {
      const dateA = a.match(logNameRegex)![1]!.replace('_', 'T');
      const dateB = b.match(logNameRegex)![1]!.replace('_', 'T');
      return new Date(dateA).getTime() - new Date(dateB).getTime();
    });

  const uniqueDates = Array.from(new Set(logFiles.map((file) => file.match(logNameRegex)![1]!)));
  const datesToDelete =
    uniqueDates.length > max ? uniqueDates.slice(0, uniqueDates.length - max) : [];
  const filesToDelete = logFiles.filter((file) =>
    datesToDelete.some((date) => file.includes(date))
  );

  filesToDelete.forEach((file) => {
    const fullPath = path.join(logsDir, file);
    fs.rmSync(fullPath, { force: true });
    Logger.info(`Deleted Old Log File: ${file}`);
  });
}

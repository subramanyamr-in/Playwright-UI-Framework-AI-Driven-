import fs from 'fs';
import path from 'path';
import { FlakyTestConstants } from './FlakyTestConstants.js';
import type { TestHistory, TestRun } from './FlakyTestTypes.js';

export class FlakyTestStore {
  private history: Record<string, TestHistory> = {};

  // Load history from disk — called once at suite start
  load(): void {
    const historyFile = fs.existsSync(FlakyTestConstants.MASTER_HISTORY_FILE)
      ? FlakyTestConstants.MASTER_HISTORY_FILE
      : FlakyTestConstants.FLAKY_HISTORY_FILE;

    if (!fs.existsSync(historyFile)) {
      this.history = {};
      return;
    }
    try {
      this.history = JSON.parse(fs.readFileSync(historyFile, 'utf-8')) as Record<
        string,
        TestHistory
      >;
    } catch {
      this.history = {};
    } // corrupt file — start fresh
  }

  // Write history to disk — called once after all results processed
  save(): void {
    fs.mkdirSync(FlakyTestConstants.FLAKY_ROOT, { recursive: true });
    const content = JSON.stringify(this.history, null, 2);

    // Save to active run folder (reports/<timestamp>/flaky-report/flaky-history.json)
    fs.writeFileSync(FlakyTestConstants.FLAKY_HISTORY_FILE, content, 'utf-8');

    // Save to master history (reports/flaky-history.json) for cross-run history persistence
    const masterDir = path.dirname(FlakyTestConstants.MASTER_HISTORY_FILE);
    if (!fs.existsSync(masterDir)) {
      fs.mkdirSync(masterDir, { recursive: true });
    }
    fs.writeFileSync(FlakyTestConstants.MASTER_HISTORY_FILE, content, 'utf-8');
  }

  // Record one test attempt
  record(
    testKey: string,
    testTitle: string,
    testFile: string,
    run: TestRun,
    isFlaky: boolean
  ): void {
    if (!this.history[testKey]) {
      this.history[testKey] = {
        testTitle,
        testFile,
        runs: [],
        flakyCount: 0,
        totalRuns: 0,
        lastSeen: run.date,
      };
    }
    const rec = this.history[testKey]!;
    rec.runs.push(run);
    // Keep only the most recent MAX_RUNS_PER_TEST entries
    if (rec.runs.length > FlakyTestConstants.MAX_RUNS_PER_TEST) {
      rec.runs = rec.runs.slice(rec.runs.length - FlakyTestConstants.MAX_RUNS_PER_TEST);
    }
    rec.totalRuns++;
    if (isFlaky) rec.flakyCount++;
    rec.lastSeen = run.date;
    rec.testFile = testFile;
  }

  getAll(): TestHistory[] {
    return Object.values(this.history);
  }
}

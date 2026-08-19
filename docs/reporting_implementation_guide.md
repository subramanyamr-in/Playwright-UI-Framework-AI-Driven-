# Step-by-Step Guide: Building a Custom Playwright Reporting & Flaky Test Tracker Module

This guide provides a comprehensive, step-by-step tutorial to build an enterprise-grade reporting system for Playwright TS test automation frameworks.

---

## 🏗️ Architecture Overview

The reporting module consists of four primary building blocks:

```mermaid
graph TD
    A["Playwright Test Run"] --> B["StepRunner"]
    A --> C["AllureReporter Wrapper"]
    A --> D["CustomReporterConfig (Playwright Reporter)"]

    B -->|"Logs & Screenshots"| C
    D -->|"Tracks Test Executions"| E["Flaky Tracker Module"]
    E --> F["flaky-history.json (Persistent Storage)"]
    E --> G["flaky-report.html (Dashboard)"]

    H["GenerateReports CLI"] -->|"Opens"| G
    H -->|"Generates/Opens"| I["Allure HTML Report"]
    H -->|"Opens"| J["Playwright HTML Report"]
```

---

## Step 1: Directory Structure & Dependencies

### 1.1 Directory Structure

Create the following directory layout under `src/helper/reporting`:

```
src/helper/reporting/
├── AllureMeta.ts
├── AllureReporter.ts
├── CustomReporterConfig.ts
├── GenerateReports.ts
├── StepRunner.ts
├── index.ts
└── flakyTracker/
    ├── FlakyTestAnalyser.ts
    ├── FlakyTestConstants.ts
    ├── FlakyTestHtmlReport.ts
    ├── FlakyTestStore.ts
    ├── FlakyTestTypes.ts
    └── index.ts
```

### 1.2 TypeScript Configuration (`tsconfig.json`)

Ensure ESM module resolution with `.js` import extension support is configured:

```json
{
  "compilerOptions": {
    "target": "esnext",
    "module": "nodenext",
    "moduleResolution": "nodenext",
    "esModuleInterop": true,
    "strict": true
  }
}
```

> [!IMPORTANT]
> When `moduleResolution` is `nodenext`, all relative import paths in your source code MUST include the explicit `.js` extension (e.g., `./flakyTracker/index.js`), even though the source files are `.ts`.

---

## Step 2: Allure Metadata & Reporter Wrapper

### File: `src/helper/reporting/AllureMeta.ts`

Defines type-safe options for test metadata.

```typescript
export type Severity = 'blocker' | 'critical' | 'normal' | 'minor' | 'trivial';

export type TestMetadataOptions = {
  epic?: string;
  feature?: string;
  story?: string | string[];
  severity?: Severity;
  owner?: string;
  component?: string;
  tags?: string[];
  issues?: Array<{ id: string; url?: string }>;
  tmsLinks?: Array<{ id: string; url?: string }>;
  description?: string;
};
```

### File: `src/helper/reporting/AllureReporter.ts`

Wrapper methods for attaching metadata, screenshots, JSON, HTML, CSV, and logs.

```typescript
import * as allure from 'allure-js-commons';
import { test } from '@playwright/test';
import fs from 'fs';
import { Logger } from '@logger';
import type { TestMetadataOptions } from './AllureMeta.js';

export class AllureReporter {
  static async attachMetadata(meta: TestMetadataOptions): Promise<void> {
    if (meta.epic) await allure.epic(meta.epic);
    if (meta.feature) await allure.feature(meta.feature);

    if (meta.story) {
      const stories = Array.isArray(meta.story) ? meta.story : [meta.story];
      for (const s of stories) await allure.story(s);
    }

    if (meta.severity) await allure.severity(meta.severity);
    if (meta.owner) await allure.owner(meta.owner);
    if (meta.component) await allure.label('component', meta.component);
    if (meta.tags?.length) await allure.tags(...meta.tags);

    if (meta.issues?.length) {
      for (const issue of meta.issues) {
        if (issue.url) await allure.issue(issue.url, issue.id);
        else await allure.label('issue', issue.id);
      }
    }

    if (meta.description) await allure.description(meta.description);
  }

  static async step<T>(name: string, body: () => Promise<T>): Promise<T> {
    Logger.info(`📍 STEP: ${name}`);
    return await test.step(name, body);
  }

  static async attachScreenshot(name: string, screenshot: Buffer | string): Promise<void> {
    try {
      const buffer = typeof screenshot === 'string' ? fs.readFileSync(screenshot) : screenshot;
      await test.info().attach(name, { body: buffer, contentType: 'image/png' });
    } catch (error) {
      Logger.error(`Failed to attach screenshot: ${error}`);
    }
  }

  static async attachJSON(name: string, data: unknown): Promise<void> {
    try {
      const jsonString = JSON.stringify(data, null, 2);
      await test.info().attach(name, { body: jsonString, contentType: 'application/json' });
    } catch (error) {
      Logger.error(`Failed to attach JSON: ${error}`);
    }
  }
}
```

---

## Step 3: Step Execution Wrapper (`StepRunner.ts`)

### File: `src/helper/reporting/StepRunner.ts`

Wraps test steps with logging, timing, and error handling.

```typescript
import { type Page, test } from '@playwright/test';
import { Logger } from '@logger';
import { AllureReporter } from './AllureReporter.js';

export class StepRunner {
  static async run<T>(stepName: string, stepBody: () => Promise<T>): Promise<T> {
    const startTime = Date.now();
    try {
      Logger.info(`▶ STEP START: ${stepName}`);
      const result = await test.step(stepName, async () => await stepBody());
      const duration = Date.now() - startTime;
      Logger.info(`✔ STEP PASSED: ${stepName} (${duration}ms)`);
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      Logger.error(`✖ STEP FAILED: ${stepName} (${duration}ms)`);
      throw error;
    }
  }

  static async runWithScreenshot<T>(
    stepName: string,
    stepBody: () => Promise<T>,
    page: Page
  ): Promise<T> {
    const result = await StepRunner.run(stepName, stepBody);
    try {
      const screenshot = await page.screenshot({ fullPage: true });
      await AllureReporter.attachScreenshot(`${stepName}-screenshot`, screenshot);
    } catch (error) {
      Logger.warn(`Screenshot capture failed: ${error}`);
    }
    return result;
  }
}
```

---

## Step 4: The Flaky Test Tracker Module (`flakyTracker/`)

### File: `src/helper/reporting/flakyTracker/FlakyTestTypes.ts`

```typescript
export type TestRun = {
  date: string;
  status: string;
  retry: number;
  durationMs: number;
  errorMessage?: string;
};

export type TestHistory = {
  testTitle: string;
  testFile: string;
  runs: TestRun[];
  flakyCount: number;
  totalRuns: number;
  lastSeen: string;
};

export type FlakyTestResult = {
  testTitle: string;
  testFile: string;
  riskLevel: 'HIGH' | 'MEDIUM' | 'LOW' | 'STABLE';
  flakyRate: number;
  flakyRateLabel: string;
  totalRuns: number;
  flakyCount: number;
  lastError?: string;
  lastSeen: string;
  recentRuns: TestRun[];
};

export type FlakySummary = {
  generatedAt: string;
  totalTests: number;
  stableTests: number;
  flakyTests: number;
  highRisk: number;
  mediumRisk: number;
  lowRisk: number;
  results: FlakyTestResult[];
};
```

### File: `src/helper/reporting/flakyTracker/FlakyTestConstants.ts`

```typescript
import path from 'path';

export class FlakyTestConstants {
  /** Master history file for cross-run persistence */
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

  MAX_RUNS_PER_TEST: 20,
  MIN_RUNS_TO_CLASSIFY: 1,

  HIGH_FLAKY_THRESHOLD: 0.4,  // >= 40% flaky -> HIGH RISK
  MED_FLAKY_THRESHOLD: 0.2,   // >= 20% flaky -> MEDIUM RISK
}
```

### File: `src/helper/reporting/flakyTracker/FlakyTestStore.ts`

```typescript
import fs from 'fs';
import { FlakyTestConstants } from './FlakyTestConstants.js';
import type { TestHistory, TestRun } from './FlakyTestTypes.js';

export class FlakyTestStore {
  private history: Record<string, TestHistory> = {};

  load(): void {
    fs.mkdirSync(FlakyTestConstants.FLAKY_ROOT, { recursive: true });
    if (!fs.existsSync(FlakyTestConstants.FLAKY_HISTORY_FILE)) {
      this.history = {};
      return;
    }
    try {
      this.history = JSON.parse(
        fs.readFileSync(FlakyTestConstants.FLAKY_HISTORY_FILE, 'utf-8')
      ) as Record<string, TestHistory>;
    } catch {
      this.history = {};
    }
  }

  save(): void {
    fs.mkdirSync(FlakyTestConstants.FLAKY_ROOT, { recursive: true });
    fs.writeFileSync(FlakyTestConstants.FLAKY_HISTORY_FILE, JSON.stringify(this.history, null, 2));
  }

  recordRun(testTitle: string, testFile: string, run: TestRun): void {
    const key = `${testFile}::${testTitle}`;

    if (!this.history[key]) {
      this.history[key] = {
        testTitle,
        testFile,
        runs: [],
        flakyCount: 0,
        totalRuns: 0,
        lastSeen: run.date,
      };
    }

    const item = this.history[key]!;
    item.runs.push(run);

    if (item.runs.length > FlakyTestConstants.MAX_RUNS_PER_TEST) {
      item.runs.shift();
    }

    item.totalRuns = item.runs.length;
    item.lastSeen = run.date;

    const hasFailed = item.runs.some((r) => r.status === 'failed');
    const hasPassed = item.runs.some((r) => r.status === 'passed');
    if (hasFailed && hasPassed) {
      item.flakyCount += 1;
    }
  }

  getHistory(): Record<string, TestHistory> {
    return this.history;
  }
}
```

### File: `src/helper/reporting/flakyTracker/FlakyTestAnalyser.ts`

```typescript
import { FlakyTestConstants } from './FlakyTestConstants.js';
import type { FlakyTestResult, TestHistory } from './FlakyTestTypes.js';

export class FlakyTestAnalyser {
  public static analyze(history: TestHistory): FlakyTestResult {
    const { testTitle, testFile, runs, flakyCount, totalRuns, lastSeen } = history;

    const flakyRate =
      totalRuns >= FlakyTestConstants.MIN_RUNS_TO_CLASSIFY ? flakyCount / totalRuns : 0;

    const riskLevel: 'HIGH' | 'MEDIUM' | 'LOW' | 'STABLE' =
      flakyRate >= FlakyTestConstants.HIGH_FLAKY_THRESHOLD
        ? 'HIGH'
        : flakyRate >= FlakyTestConstants.MED_FLAKY_THRESHOLD
          ? 'MEDIUM'
          : flakyRate > 0
            ? 'LOW'
            : 'STABLE';

    const lastError = [...runs]
      .reverse()
      .find((r) => r.status === 'failed' && r.errorMessage)?.errorMessage;

    return {
      testTitle,
      testFile,
      riskLevel,
      flakyRate,
      flakyRateLabel: `${Math.round(flakyRate * 100)}%`,
      totalRuns,
      flakyCount,
      lastError,
      lastSeen,
      recentRuns: runs.slice(-10),
    };
  }
}
```

### File: `src/helper/reporting/flakyTracker/FlakyTestHtmlReport.ts`

```typescript
import type { FlakySummary } from './FlakyTestTypes.js';

export class FlakyTestHtmlReport {
  public static generate(summary: FlakySummary): string {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Flaky Test Reliability Dashboard</title>
  <style>
    body { font-family: system-ui, sans-serif; background: #0f172a; color: #f8fafc; padding: 2rem; }
    h1 { color: #38bdf8; }
    .card { background: #1e293b; border-radius: 8px; padding: 1.5rem; margin-bottom: 1rem; }
    .stat { font-size: 2rem; font-weight: bold; }
    .high { color: #ef4444; }
    .medium { color: #f97316; }
    .low { color: #eab308; }
    .stable { color: #22c55e; }
  </style>
</head>
<body>
  <h1>🔍 Flaky Test Reliability Report</h1>
  <div class="card">
    <p>Generated At: ${summary.generatedAt}</p>
    <p>Total Tests: ${summary.totalTests} | Stable: <span class="stable">${summary.stableTests}</span> | Flaky: <span class="high">${summary.flakyTests}</span></p>
  </div>
</body>
</html>`;
  }
}
```

### File: `src/helper/reporting/flakyTracker/index.ts`

```typescript
export * from './FlakyTestTypes.js';
export * from './FlakyTestConstants.js';
export * from './FlakyTestStore.js';
export * from './FlakyTestAnalyser.js';
export * from './FlakyTestHtmlReport.js';
```

---

## Step 5: Custom Playwright Reporter (`CustomReporterConfig.ts`)

### File: `src/helper/reporting/CustomReporterConfig.ts`

```typescript
import type {
  Reporter,
  FullConfig,
  Suite,
  FullResult,
  TestCase,
  TestResult,
} from '@playwright/test/reporter';
import fs from 'fs';
import {
  FlakyTestStore,
  FlakyTestAnalyser,
  FlakyTestHtmlReport,
  FlakyTestConstants,
  type FlakySummary,
} from './flakyTracker/index.js';

export default class CustomReporterConfig implements Reporter {
  private flakyStore = new FlakyTestStore();

  onBegin(_config: FullConfig, _suite: Suite): void {
    this.flakyStore.load();
  }

  onTestEnd(test: TestCase, result: TestResult): void {
    const testTitle = test.title;
    const testFile = test.location.file;

    this.flakyStore.recordRun(testTitle, testFile, {
      date: new Date().toISOString(),
      status: result.status,
      retry: result.retry,
      durationMs: result.duration,
      errorMessage: result.error?.message?.split('\n')[0],
    });
  }

  onEnd(_result: FullResult): void {
    this.flakyStore.save();
    const history = this.flakyStore.getHistory();
    const analyzed = Object.values(history).map((item) => FlakyTestAnalyser.analyze(item));

    const summary: FlakySummary = {
      generatedAt: new Date().toISOString(),
      totalTests: analyzed.length,
      stableTests: analyzed.filter((a) => a.riskLevel === 'STABLE').length,
      flakyTests: analyzed.filter((a) => a.riskLevel !== 'STABLE').length,
      highRisk: analyzed.filter((a) => a.riskLevel === 'HIGH').length,
      mediumRisk: analyzed.filter((a) => a.riskLevel === 'MEDIUM').length,
      lowRisk: analyzed.filter((a) => a.riskLevel === 'LOW').length,
      results: analyzed,
    };

    fs.mkdirSync(FlakyTestConstants.FLAKY_ROOT, { recursive: true });
    fs.writeFileSync(FlakyTestConstants.FLAKY_SUMMARY_FILE, JSON.stringify(summary, null, 2));
    fs.writeFileSync(FlakyTestConstants.FLAKY_REPORT_HTML, FlakyTestHtmlReport.generate(summary));
  }
}
```

---

## Step 6: Barrel Export (`src/helper/reporting/index.ts`)

```typescript
export * from './AllureMeta.js';
export * from './AllureReporter.js';
export { default as CustomReporterConfig } from './CustomReporterConfig.js';
export * from './GenerateReports.js';
export * from './StepRunner.js';
export * from './flakyTracker/index.js';
```

---

## Step 7: Configuring Playwright (`playwright.config.ts`)

Add `CustomReporterConfig` and `allure-playwright` into `reporter`:

```typescript
import { defineConfig } from '@playwright/test';

export default defineConfig({
  reporter: [
    ['list'],
    ['html', { outputFolder: 'reports/latest/html', open: 'never' }],
    ['allure-playwright', { outputFolder: 'reports/latest/allure-results' }],
    ['./src/helper/reporting/CustomReporterConfig.ts'],
  ],
});
```

---

## Step 8: Writing Tests using the Reporting Helper

### Example: `tests/example.spec.ts`

```typescript
import { test, expect } from '@playwright/test';
import { AllureReporter, StepRunner } from '../src/helper/reporting/index.js';

test.describe('E-Commerce Checkout', () => {
  test('Complete purchase flow', async ({ page }) => {
    await AllureReporter.attachMetadata({
      epic: 'E-Commerce',
      feature: 'Checkout Flow',
      severity: 'critical',
      tags: ['Smoke', 'P0'],
    });

    await StepRunner.run('Navigate to Store', async () => {
      await page.goto('https://example.com');
    });

    await StepRunner.runWithScreenshot(
      'Validate Title',
      async () => {
        await expect(page).toHaveTitle(/Example Domain/);
      },
      page
    );
  });
});
```

# AGENTS.md — AI Agent Guidelines & Repository Architecture

Welcome to the **Playwright UI Automation Framework (AI-Driven)**. This document serves as the authoritative operational guide for AI Coding Agents (such as Antigravity, Claude Code, GitHub Copilot, Cursor, etc.) working in this codebase.

---

## 1. Role & Identity

As an AI Coding Agent in this repository, you operate as an **Autonomous QA Automation Architect & Senior Engineer**. Your primary responsibilities are:

- **Build & Maintain Test Infrastructure:** Design clean, scalable, maintainable Page Object Models (POMs), custom fixtures, and reusable helpers.
- **Ensure High Test Reliability:** Enforce web-first assertions, eliminate non-deterministic waits/flakiness, and guarantee strict test isolation.
- **Adhere to Framework Architecture:** Maintain strict alignment with repository conventions, TypeScript ESM rules, locator strategies, and reporting standards.
- **Self-Healing & Debugging:** Diagnose test failures using traces, screenshots, and live browser inspection before applying surgical, diff-focused code fixes.

---

## 2. Framework Context & Tech Stack

### Core Technology Stack

- **Language & Runtime:** TypeScript (`ESNext` target, `nodenext` module resolution with Node.js ES Modules).
- **Test Runner:** `@playwright/test` (v1.62+).
- **CLI & Agent Tools:** `@playwright/cli` (`playwright-cli`) for token-efficient browser interaction.
- **Reporting Engine:** Allure Playwright (`allure-playwright`, `allure-commandline`) with custom `AllureReporter` metadata wrappers and a custom `FlakyTestAnalyser`.
- **Config & Environment:** `dotenv`, `zod` for typed runtime validation, managed via `PlaywrightConfigManager`.
- **Code Quality:** ESLint, Prettier, Husky pre-commit hooks, `lint-staged`.

### Path Aliases (`tsconfig.json`)

Always use configured path aliases for imports. **CRITICAL:** Because `moduleResolution` is set to `nodenext`, **all relative and path-aliased imports MUST include the `.js` file extension**.

| Alias                         | Target Path                     | Example Import Usage                                                            |
| :---------------------------- | :------------------------------ | :------------------------------------------------------------------------------ |
| `@fixtures/*`                 | `./src/fixtures/*`              | `import { test } from '@fixtures/UiFixture.js';`                                |
| `@pages/*`                    | `./src/pages/*`                 | `import { AdminLoginPage } from '@pages/AdminLoginPage.js';`                    |
| `@helper/*`                   | `./src/helper/*`                | `import { StepRunner } from '@helper/reporting/StepRunner.js';`                 |
| `@config/*`                   | `./src/config/*`                | `import { PlaywrightConfigManager } from '@playwright-config-manager';`         |
| `@enums` / `@enums/*`         | `./src/support/enums/*`         | `import { Epic, Feature, Severity } from '@enums';`                             |
| `@locators/*`                 | `./src/support/locators/*`      | `import { AdminLoginPageLocators } from '@locators/AdminLoginPageLocators.js';` |
| `@test-data` / `@test-data/*` | `./src/test-data/*`             | `import { AdminTestData } from '@test-data';`                                   |
| `@utils` / `@utils/*`         | `./src/utils/*`                 | `import { TestDataUtils } from '@utils';`                                       |
| `@logger`                     | `./src/helper/logger/Logger.ts` | `import { Logger } from '@logger';`                                             |

### Repository Structure

```text
playwright-ui-framework-ai-driven/
├── .github/workflows/      # CI/CD pipeline definitions
├── docs/                   # Framework architecture & agent prompt guides
├── src/
│   ├── config/             # Environment & Playwright configuration managers
│   │   ├── global/         # Global setup & teardown hooks
│   │   ├── PageSetup.ts    # Browser setup utilities
│   │   └── PlaywrightConfigManager.ts
│   ├── fixtures/           # Custom Playwright fixtures (UiFixture.ts)
│   ├── helper/
│   │   ├── actions/        # Modular page actions (PageActions, InputActions, WaitActions, etc.)
│   │   ├── assertions/     # Centralized assertion utilities (AssertUtils.ts)
│   │   ├── logger/         # Winston logger (Logger.ts)
│   │   └── reporting/      # Allure reporter, StepRunner, & Flaky Test Analyser
│   ├── pages/              # Page Object Models extending BasePage
│   ├── support/
│   │   ├── constants/      # Setup & path constants
│   │   ├── enums/          # Allure metadata enums (Epic, Feature, Severity)
│   │   └── locators/       # Dedicated locator classes/objects
│   ├── test-data/          # Test data models & providers (adminTestData.ts)
│   └── utils/              # Helper utilities (DateUtils, StringUtils, TestDataUtils)
├── tests/                  # Playwright test spec files (*.spec.ts)
├── playwright.config.ts    # Main Playwright configuration file
└── package.json            # Scripts & dependencies
```

---

## 3. Tooling, CLI & MCP Integration Guidelines

### `@playwright/cli` vs. Playwright MCP

This repository integrates `@playwright/cli` (`playwright-cli`) as referenced in the official [Playwright CLI Documentation](https://playwright.dev/docs/getting-started-cli).

| Tool                                     | Primary Use Case                                                                                      | Token Efficiency           | Mechanism                                                                                |
| :--------------------------------------- | :---------------------------------------------------------------------------------------------------- | :------------------------- | :--------------------------------------------------------------------------------------- |
| **`playwright-cli`** (`@playwright/cli`) | **Coding Agent standard workflows** (exploring DOM, element ref discovery, validating selectors live) | **High (Token-efficient)** | Terminal CLI commands returning concise accessibility trees & element refs (`e5`, `e21`) |
| **Playwright MCP**                       | Interactive, state-heavy agentic loops                                                                | Moderate / Heavy           | Direct JSON-RPC MCP tool calls                                                           |

### Choosing Between Interactive Tooling & Static Edits

- **Use `playwright-cli` / MCP for:**
  - Discovering element locators on live pages.
  - Verifying element accessibility tree references (`e1`, `e2`, etc.).
  - Reproducing failed test steps manually to capture DOM state or screenshot.
  - Inspecting traces or network calls.
- **Use Static Code Edits for:**
  - Writing or updating Page Object Model classes (`src/pages/`).
  - Adding locators to `src/support/locators/`.
  - Writing test specs in `tests/*.spec.ts`.
  - Modifying utilities, fixtures, or configuration.

---

## 4. Code Quality & Best Practices

### Locator Strategy (Playwright Built-In First)

**Mandatory Directive:** Always maximize the use of Playwright's built-in, accessibility-first locators (`page.getBy*`). Alternative locators (CSS selectors, XPath) should **ONLY** be used as a last resort when it is technically impossible to target an element using built-in locators.

Priority Order for Locators:

1. `page.getByRole(...)` (e.g., `page.getByRole('button', { name: 'Submit' })`) — **Primary Standard**
2. `page.getByText(...)`
3. `page.getByLabel(...)`
4. `page.getByPlaceholder(...)`
5. `page.getByAltText(...)` / `page.getByTitle(...)`
6. `page.getByTestId(...)`
7. **Fallback Only (When Built-In Locators Are Impossible):** Scoped CSS / XPath selectors (avoid brittle structural chains like `div > ul > li:nth-child(3) > a`).

Locators must be defined in dedicated locator files (`src/support/locators/`) or within Page Object Model classes.

### Asynchronous Synchronization & Assertions

- **NO Hardcoded Sleeps:** Never use `page.waitForTimeout(...)` or `setTimeout`.
- **Web-First Assertions:** Always use auto-retrying assertions via `AssertUtils` or `expect(...)`:
  ```typescript
  // Recommended
  await assertUtils.assertVisible(
    page.getByRole('heading', { name: 'Dashboard' }),
    'Dashboard Header'
  );
  await expect(page.getByRole('button', { name: 'Save' })).toBeEnabled();

  // FORBIDDEN
  await page.waitForTimeout(5000); // ❌ Do NOT use hardcoded waits!
  ```

### Page Object Model (POM) Pattern

- Every UI page must have a dedicated class in `src/pages/` extending `BasePage`.
- Page objects receive `PageActions` in their constructor:
  ```typescript
  export class AdminLoginPage extends BasePage {
    constructor(pageActions: PageActions) {
      super(pageActions);
    }
  }
  ```
- Expose business-level actions (`login(username, password)`) rather than low-level click/type calls inside test files.

### Custom Fixtures & Reporting Integration

- Spec files must import `test` and `expect` from `@fixtures/UiFixture.js` (NOT directly from `@playwright/test`).
- Structure tests using `StepRunner.run` and attach Allure metadata:
  ```typescript
  import { test, expect } from '@fixtures/UiFixture.js';
  import { AllureReporter, StepRunner } from '@helper/reporting/index.js';
  import { Epic, Feature, Severity } from '@enums';

  test.describe('Admin Authentication', () => {
    test('successful login @smoke @P1', async ({ adminLoginPage, assertUtils }) => {
      await AllureReporter.attachMetadata({
        epic: Epic.AUTHENTICATION,
        feature: Feature.LOGIN,
        severity: Severity.CRITICAL,
        owner: 'QA Automation Team',
        tags: ['Smoke', 'P1'],
      });

      await StepRunner.run('Navigate to Login Page', async () => {
        await adminLoginPage.navigateTo();
      });

      await StepRunner.run('Perform Login', async () => {
        await adminLoginPage.login(credentials.username, credentials.password);
      });

      await StepRunner.run('Verify Dashboard Visibility', async () => {
        const isVisible = await adminLoginPage.isDashboardVisible();
        await assertUtils.assertTrue(isVisible, 'Dashboard header visible');
      });
    });
  });
  ```

---

## 5. Operational Workflows & CLI Commands

### NPM Execution Scripts

Run commands from the repository root:

```bash
# Run all tests
npx playwright test

# Run a specific spec file
npx playwright test tests/adminLogin.spec.ts

# Run tests with tag filtering
npx playwright test --grep "@smoke"

# Run tests in headed browser mode
npx playwright test --headed

# Run tests in Playwright UI mode
npx playwright test --ui

# Inspect HTML report
npx playwright show-report

# Inspect test trace file
npx playwright show-trace test-results/<folder>/trace.zip

# Generate and view Allure report
npm run report:allure

# Analyze flaky test metrics
npm run report:flaky

# Format and lint code
npm run format
npm run lint
```

### `playwright-cli` Workflow

To interactively explore or debug pages using `@playwright/cli`:

```bash
# 1. Install agent skills reference
npx playwright-cli install --skills

# 2. Open a page session
npx playwright-cli open https://opensource-demo.orangehrmlive.com/

# 3. Interact using accessibility element refs returned in the snapshot
npx playwright-cli type "Admin" e5
npx playwright-cli type "admin123" e8
npx playwright-cli click e12
npx playwright-cli screenshot
```

### Standard Debugging Workflow for Test Failures

1. **Detect Failure:** Run test suite via `npx playwright test`.
2. **Inspect Artifacts:** Examine trace, error logs, and failure screenshot (automatically saved in `test-results/`).
3. **Reproduce & Diagnose:** Use `playwright-cli` or Playwright UI mode (`npx playwright test --ui`) to reproduce failure step-by-step.
4. **Apply Fix:** Make surgical code changes to POM, locator, or fixture files adhering to ESM (`.js` import extensions).
5. **Verify:** Run test locally to ensure clean execution, then run `npm run lint` and `npm run format`.

---

## 6. Agent Rules & Constraints

1. **TypeScript ESM Compatibility:** Always append `.js` to local relative and aliased imports (`import { ... } from '@pages/AdminLoginPage.js';`).
2. **Strict Code Quality:** Do not bypass linter rules or disable type-checking. Run `npm run lint` and `npm run format` after edits.
3. **No Flaky Sleep Hacks:** Never introduce `page.waitForTimeout()`. Rely on web-first assertions and Playwright auto-waiting.
4. **Clean Contexts & Isolation:** Ensure tests remain completely independent. Never share mutable global state across test runs.
5. **Diff-Focused Explanations:** When explaining proposed code changes or debugging reports, provide concise, clear diff summaries.

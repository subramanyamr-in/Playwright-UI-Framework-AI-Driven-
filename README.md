# Playwright UI Framework (AI-Driven)

A robust, enterprise-grade UI Automation Framework built with **Playwright**, **TypeScript**, and modern design patterns.

## 🚀 Features

- **Page Object Model (POM)**: Decoupled UI page elements and user actions for high maintainability.
- **Custom Test Fixtures**: Custom Playwright fixtures providing pre-configured `pageActions`, `assertUtils`, and setup tools.
- **Allure & HTML Reporting**: Built-in Allure reporting integration with rich metadata (Epic, Feature, Story, Severity, Owner, Tags, Jira Issues).
- **Flaky Test Tracker**: Custom reporting tool for identifying and tracking flaky test executions.
- **Centralized Configuration**: Environment-aware configuration manager powered by `dotenv` and `zod`.
- **Code Quality**: Pre-configured ESLint, Prettier, and Husky pre-commit hooks.

---

## 📁 Project Structure

```text
├── src/
│   ├── config/         # Environment & framework configuration managers
│   ├── fixtures/       # Custom Playwright fixtures
│   ├── helper/         # Reporting, step runners, and Allure helpers
│   ├── pages/          # Page Object Model (POM) classes
│   ├── support/        # Global setup & teardown scripts
│   ├── test-data/      # Test data models and data providers
│   └── utils/          # Assertion, logging (Winston), and page action utilities
├── tests/              # Playwright spec test files
├── docs/               # Architecture guides and documentation
├── playwright.config.ts# Main Playwright configuration file
└── package.json        # Dependencies and execution scripts
```

---

## 🛠️ Prerequisites

- **Node.js** (v18 or higher)
- **npm** (v9 or higher)

---

## 💻 Getting Started

1. **Clone the repository:**

   ```bash
   git clone <repository-url>
   cd playwright-ui-framework-ai-driven
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Install Playwright browsers:**
   ```bash
   npx playwright install
   ```

---

## 🧪 Running Tests

- **Run all tests:**

  ```bash
  npx playwright test
  ```

- **Run tests in UI mode:**

  ```bash
  npx playwright test --ui
  ```

- **Run specific test file:**

  ```bash
  npx playwright test tests/adminLogin.spec.ts
  ```

- **Run tests in headed mode:**
  ```bash
  npx playwright test --headed
  ```

---

## 📊 Reporting & Utilities

- **Generate Allure Report:**

  ```bash
  npm run report:allure:generate
  ```

- **Open Allure Report:**

  ```bash
  npm run report:allure:open
  ```

- **Generate & Open Allure Report (Combined):**

  ```bash
  npm run report:allure
  ```

- **Check Flaky Tests:**

  ```bash
  npm run report:flaky
  ```

- **Lint and Format Code:**
  ```bash
  npm run lint
  npm run format
  ```

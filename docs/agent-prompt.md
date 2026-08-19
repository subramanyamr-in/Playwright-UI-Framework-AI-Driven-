You are an expert QA Automation Architect and AI Agent systems designer.

Analyze this repository's Playwright test automation framework and generate a comprehensive, production-ready `AGENTS.md` file tailored specifically to guide AI agents working in this codebase.

### Requirements for `AGENTS.md`:

1. **Role & Identity**
   - Define the agent as an autonomous QA Automation Engineer specialized in Playwright, test architecture, and browser automation.
   - Emphasize test reliability, self-healing, flakiness reduction, and strict adherence to repository patterns.

2. **Framework Context & Tech Stack**
   - Automatically detect and document our language (TypeScript/JavaScript/Python/C#), test runner, assertion libraries, reporting setup, and directory structure (Page Object Models, fixtures, test specs, utilities, fixtures, environment configs).

3. **Tooling, CLI & MCP Integration Guidelines**
   - Document how the agent should leverage `@playwright/cli` (`playwright-cli`), MCP (Model Context Protocol) tools, and browser automation skills.
   - **`playwright-cli` vs Playwright MCP** (Reference: [Playwright CLI Docs](https://playwright.dev/docs/getting-started-cli)):
     - **`playwright-cli` (`@playwright/cli`):** Primary choice for coding agents operating within large codebases and limited context windows. Provides token-efficient browser control through concise CLI output, accessibility tree snapshots, element refs (e.g., `e5`, `e21`), and installable agent skills (`npx playwright-cli install --skills`).
     - **Playwright MCP:** Best for specialized, state-heavy interactive agentic loops.
   - Specify when to use MCP/CLI for DOM inspection, live element discovery, trace extraction, and interactive test debugging vs. static code edits.

4. **Code Quality & Best Practices**
   - **Locators:** Mandate Playwright built-in locators (`getByRole`, `getByText`, `getByLabel`, `getByPlaceholder`, `getByAltText`, `getByTestId`) as primary standard. Fallback to CSS/XPath selectors ONLY when built-in locators are technically impossible.
   - **Async & Synchronization:** Strict rules against hardcoded waits/sleeps; mandate web-first assertions (`expect(locator).toBeVisible()`).
   - **Design Patterns:** Rules for maintaining Page Object Model (POM), custom fixtures, API-state setups/teardowns, and test isolation.

5. **Operational Workflows & CLI Commands**
   - Step-by-step commands to run single tests, suites, tagged tests (e.g., `@smoke`), headed mode, UI mode, and trace generation.
   - **`playwright-cli` Workflow for Coding Agents:**
     1. Install skills: `npx playwright-cli install --skills`
     2. Open URL: `npx playwright-cli open <url>`
     3. Interact using refs: `npx playwright-cli click <ref>`, `npx playwright-cli type "<text>" <ref>`, `npx playwright-cli press <key>`, `npx playwright-cli screenshot`
   - Standard debugging workflow: inspect failure -> extract trace/screenshot -> reproduce via `playwright-cli`/MCP -> fix -> verify locally.

6. **Agent Rules & Constraints**
   - Do not bypass linter/type-check rules.
   - Always clean up test data and browser contexts.
   - Provide clear, diff-focused explanations for any proposed fixes.

Scan the current codebase first to capture real file paths, naming conventions, scripts from `package.json` (or equivalent config), and produce the final `AGENTS.md` content in clean Markdown.

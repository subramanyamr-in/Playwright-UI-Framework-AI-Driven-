# Action Helper Classes Implementation & Usage Guide

Comprehensive reference guide for all action helper classes in the framework (`src/helper/actions/`). This guide covers architectural design, complete API references, fixture injection, and practical usage patterns across Playwright test specs.

---

## Table of Contents

1. [Architecture & Framework Overview](#architecture--framework-overview)
2. [Fixture Access & Injection](#fixture-access--injection)
3. [Unified Facade: `UIActions`](#unified-facade-uiactions)
4. [Action Class API References](#action-class-api-references)
   - [`PageActions`](#1-pageactions)
   - [`UIElementActions`](#2-uielementactions)
   - [`InputActions`](#3-inputactions)
   - [`DropDownActions`](#4-dropdownactions)
   - [`CheckboxActions`](#5-checkboxactions)
   - [`WaitActions`](#6-waitactions)
   - [`LocatorHelper`](#7-locatorhelper)
5. [End-to-End Test Examples](#end-to-end-test-examples)

---

## Architecture & Framework Overview

The framework abstracts raw Playwright interactions into modular, domain-specific helper classes under `src/helper/actions/`. Each helper class provides built-in logging via `Logger`, step tracking via `StepRunner`, and automatic selector resolution (accepting either raw CSS/XPath string selectors or Playwright `Locator` objects).

```
src/helper/actions/
├── PageActions.ts       # Browser context, navigation, tabs, frames, alerts & storage
├── UIElementActions.ts  # Mouse actions, clicks, hovers, text extraction & scrolling
├── InputActions.ts      # Input fields, keyboard typing, clearing & file uploads
├── DropDownActions.ts   # HTML <select> dropdown option selection & inspection
├── CheckboxActions.ts   # Checkbox & radio button state toggles & verifications
├── WaitActions.ts       # Explicit waiting, polling predicates & DOM state sync
├── LocatorHelper.ts     # Locator resolution strategies (getByRole, getByTestId, etc.)
└── UIActions.ts         # Unified facade combining all UI action classes
```

---

## Fixture Access & Injection

Action classes are automatically instantiated per test session and exposed via Playwright fixtures in [`src/fixtures/UiFixture.ts`](file:///Users/subramanyamr/AutomationTesting/playwright-ui-framework-ai-driven/src/fixtures/UiFixture.ts).

Import `test` from `@fixtures/UiFixture.js` and destructure the required fixture:

```typescript
import { test } from '@fixtures/UiFixture.js';

test('sample test', async ({ pageActions, waitActions, uiActions }) => {
  // Use fixtures directly
});
```

---

## Unified Facade: `UIActions`

The `UIActions` facade aggregates `PageActions`, `UIElementActions`, `InputActions`, `DropDownActions`, and `CheckboxActions` under a single entry point:

```typescript
test('using UIActions facade', async ({ uiActions }) => {
  await uiActions.pageActions.gotoURL('https://example.com', 'Homepage');
  await uiActions.input.fill('#username', 'testuser');
  await uiActions.input.fill('#password', 'secret');
  await uiActions.checkbox.check('#remember-me');
  await uiActions.dropdown.selectByLabel('#country', 'United States');
  await uiActions.element.click('#submit-btn');
});
```

---

## Action Class API References

### 1. `PageActions`

Wraps Playwright `Page` and `BrowserContext` actions for page navigation, window management, frame switching, dialog handling, screenshots, and local storage.

#### Key Methods

| Method                | Signature                                                                 | Description                                  |
| :-------------------- | :------------------------------------------------------------------------ | :------------------------------------------- |
| `gotoURL`             | `gotoURL(url: string, description?: string): Promise<void>`               | Navigates to target URL with step logging.   |
| `reloadPage`          | `reloadPage(): Promise<void>`                                             | Reloads the active page.                     |
| `goBack`              | `goBack(): Promise<void>`                                                 | Navigates back in browser history.           |
| `goForward`           | `goForward(): Promise<void>`                                              | Navigates forward in browser history.        |
| `getCurrentUrl`       | `getCurrentUrl(): Promise<string>`                                        | Gets active page URL.                        |
| `getTitle`            | `getTitle(): Promise<string>`                                             | Gets active page title.                      |
| `getPageContent`      | `getPageContent(): Promise<string>`                                       | Returns full page HTML content.              |
| `resizePage`          | `resizePage(width: number, height: number): Promise<void>`                | Resizes browser viewport.                    |
| `openNewPage`         | `openNewPage(): Promise<Page>`                                            | Opens and switches to a new tab/window.      |
| `switchPage`          | `switchPage(winNum: number): Promise<void>`                               | Switches active page by 0-based tab index.   |
| `switchToDefaultPage` | `switchToDefaultPage(): Promise<void>`                                    | Switches back to original tab (index 0).     |
| `closePage`           | `closePage(winNum?: number): Promise<void>`                               | Closes specified or active tab.              |
| `switchToFrameAsPage` | `switchToFrameAsPage(selector: string): Promise<void>`                    | Switches active page scope into iframe.      |
| `clearSession`        | `clearSession(): Promise<void>`                                           | Clears cookies and local/session storage.    |
| `takeScreenshot`      | `takeScreenshot(path?: string, fullPage?: boolean): Promise<Buffer>`      | Captures page screenshot.                    |
| `handleDialog`        | `handleDialog(action?: 'accept' \| 'dismiss', promptText?: string): void` | Sets up automatic JS alert/confirm listener. |
| `scrollToBottom`      | `scrollToBottom(): Promise<void>`                                         | Scrolls to bottom of page.                   |
| `scrollToTop`         | `scrollToTop(): Promise<void>`                                            | Scrolls to top of page.                      |
| `setLocalStorageItem` | `setLocalStorageItem(key: string, value: string): Promise<void>`          | Sets item in localStorage.                   |
| `getLocalStorageItem` | `getLocalStorageItem(key: string): Promise<string \| null>`               | Retrieves item from localStorage.            |

#### Usage Example

```typescript
test('PageActions Usage', async ({ pageActions }) => {
  await pageActions.gotoURL('https://playwright.dev/', 'Playwright Homepage');

  // Tab handling
  const newPage = await pageActions.openNewPage();
  await pageActions.switchPage(1);
  await pageActions.closePage(1);
  await pageActions.switchToDefaultPage();

  // Dialog handling
  pageActions.handleDialog('accept');

  // Storage & Screenshots
  await pageActions.setLocalStorageItem('theme', 'dark');
  await pageActions.takeScreenshot('reports/screenshots/home.png');
});
```

---

### 2. `UIElementActions`

Provides high-level mouse clicks, double-clicks, right-clicks, hovers, drag-and-drop, text extraction, element state checks, and scrolling.

#### Key Methods

| Method             | Signature                                                                                      | Description                                          |
| :----------------- | :--------------------------------------------------------------------------------------------- | :--------------------------------------------------- |
| `click`            | `click(input: string \| Locator, maxRetries?: number): Promise<void>`                          | Clicks element with automatic retries and scroll.    |
| `forceClick`       | `forceClick(input: string \| Locator): Promise<void>`                                          | Performs force click bypassing actionability checks. |
| `clickAtPosition`  | `clickAtPosition(input: string \| Locator, position: { x: number, y: number }): Promise<void>` | Clicks at explicit relative pixel offsets.           |
| `doubleClick`      | `doubleClick(input: string \| Locator): Promise<void>`                                         | Double-clicks element.                               |
| `rightClick`       | `rightClick(input: string \| Locator): Promise<void>`                                          | Context/right-clicks element.                        |
| `hover`            | `hover(input: string \| Locator): Promise<void>`                                               | Hovers mouse over element.                           |
| `dragAndDrop`      | `dragAndDrop(source: string \| Locator, target: string \| Locator): Promise<void>`             | Drags source element and drops onto target.          |
| `focus`            | `focus(input: string \| Locator): Promise<void>`                                               | Sets keyboard focus onto element.                    |
| `text`             | `text(input: string \| Locator): Promise<string>`                                              | Returns inner text of element.                       |
| `texts`            | `texts(input: string \| Locator): Promise<string[]>`                                           | Returns inner text array for all matching elements.  |
| `getAttribute`     | `getAttribute(input: string \| Locator, attribute: string): Promise<string \| null>`           | Gets attribute value.                                |
| `isElementVisible` | `isElementVisible(input: string \| Locator): Promise<boolean>`                                 | Checks if element is currently visible.              |
| `isElementEnabled` | `isElementEnabled(input: string \| Locator): Promise<boolean>`                                 | Checks if element is currently enabled.              |
| `count`            | `count(input: string \| Locator): Promise<number>`                                             | Returns matching element count.                      |
| `scrollIntoView`   | `scrollIntoView(input: string \| Locator): Promise<void>`                                      | Scrolls element into viewport.                       |

#### Usage Example

```typescript
test('UIElementActions Usage', async ({ pageActions }) => {
  const elementActions = new UIElementActions(pageActions);

  await elementActions.click('#submit-button');
  await elementActions.hover('.dropdown-menu');
  await elementActions.dragAndDrop('#item-1', '#trash-can');

  const headerText = await elementActions.text('h1.title');
  const isBtnEnabled = await elementActions.isElementEnabled('#checkout-btn');
});
```

---

### 3. `InputActions`

Handles text box population, character typing, input clearing, key combinations, and file uploads.

#### Key Methods

| Method            | Signature                                                                              | Description                                                       |
| :---------------- | :------------------------------------------------------------------------------------- | :---------------------------------------------------------------- |
| `fill`            | `fill(input: string \| Locator, value: string): Promise<void>`                         | Clears and fills text into input field.                           |
| `type`            | `type(input: string \| Locator, text: string, delay?: number): Promise<void>`          | Types text character by character with optional delay.            |
| `clear`           | `clear(input: string \| Locator): Promise<void>`                                       | Clears text from input field.                                     |
| `appendText`      | `appendText(input: string \| Locator, text: string): Promise<void>`                    | Appends text to existing field value.                             |
| `fillAndPressKey` | `fillAndPressKey(input: string \| Locator, value: string, key: string): Promise<void>` | Fills input and presses specified keyboard key (e.g., `'Enter'`). |
| `fillAndBlur`     | `fillAndBlur(input: string \| Locator, value: string): Promise<void>`                  | Fills input and triggers blur event.                              |
| `pressKeys`       | `pressKeys(input: string \| Locator, keys: string[]): Promise<void>`                   | Sequentially presses array of keyboard keys.                      |
| `uploadFile`      | `uploadFile(input: string \| Locator, filePath: string \| string[]): Promise<void>`    | Uploads single or multiple files into file input.                 |
| `clearFileUpload` | `clearFileUpload(input: string \| Locator): Promise<void>`                             | Clears file selection from file input.                            |
| `getValue`        | `getValue(input: string \| Locator): Promise<string>`                                  | Reads input field's current value attribute.                      |
| `fillAndVerify`   | `fillAndVerify(input: string \| Locator, value: string): Promise<void>`                | Fills input and asserts value matches.                            |

#### Usage Example

```typescript
test('InputActions Usage', async ({ pageActions }) => {
  const inputActions = new InputActions(pageActions);

  await inputActions.fill('#search-input', 'Playwright framework');
  await inputActions.fillAndPressKey('#search-input', 'TypeScript', 'Enter');
  await inputActions.uploadFile('input[type="file"]', 'test-data/sample.pdf');
});
```

---

### 4. `DropDownActions`

Manages HTML `<select>` dropdown element option selection and options list inspection.

#### Key Methods

| Method               | Signature                                                                   | Description                                        |
| :------------------- | :-------------------------------------------------------------------------- | :------------------------------------------------- |
| `selectByValue`      | `selectByValue(input: string \| Locator, value: string): Promise<void>`     | Selects option by `value` attribute.               |
| `selectByLabel`      | `selectByLabel(input: string \| Locator, label: string): Promise<void>`     | Selects option by visible text label.              |
| `selectByIndex`      | `selectByIndex(input: string \| Locator, index: number): Promise<void>`     | Selects option by 0-based index.                   |
| `selectMultiple`     | `selectMultiple(input: string \| Locator, values: string[]): Promise<void>` | Selects multiple values in multi-select dropdown.  |
| `getSelectedValue`   | `getSelectedValue(input: string \| Locator): Promise<string>`               | Returns value of currently selected option.        |
| `getSelectedText`    | `getSelectedText(input: string \| Locator): Promise<string>`                | Returns visible text of currently selected option. |
| `getAllOptions`      | `getAllOptions(input: string \| Locator): Promise<string[]>`                | Returns array of all option visible labels.        |
| `getAllOptionValues` | `getAllOptionValues(input: string \| Locator): Promise<string[]>`           | Returns array of all option values.                |
| `hasOption`          | `hasOption(input: string \| Locator, optionText: string): Promise<boolean>` | Checks if option label exists in dropdown.         |

#### Usage Example

```typescript
test('DropDownActions Usage', async ({ pageActions }) => {
  const dropdownActions = new DropDownActions(pageActions);

  await dropdownActions.selectByLabel('#country-select', 'United States');
  await dropdownActions.selectByValue('#role-select', 'admin');

  const selectedCountry = await dropdownActions.getSelectedText('#country-select');
  const allCountries = await dropdownActions.getAllOptions('#country-select');
});
```

---

### 5. `CheckboxActions`

Manages checkbox and radio button checking, unchecking, toggling, and state verification.

#### Key Methods

| Method             | Signature                                                                     | Description                                                                 |
| :----------------- | :---------------------------------------------------------------------------- | :-------------------------------------------------------------------------- |
| `check`            | `check(input: string \| Locator): Promise<void>`                              | Checks checkbox or radio button if not checked.                             |
| `uncheck`          | `uncheck(input: string \| Locator): Promise<void>`                            | Unchecks checkbox if checked.                                               |
| `toggle`           | `toggle(input: string \| Locator): Promise<void>`                             | Toggles state of checkbox.                                                  |
| `setChecked`       | `setChecked(input: string \| Locator, checked: boolean): Promise<void>`       | Explicitly sets checkbox state (`true` for checked, `false` for unchecked). |
| `isChecked`        | `isChecked(input: string \| Locator): Promise<boolean>`                       | Returns `true` if checkbox is checked.                                      |
| `waitForChecked`   | `waitForChecked(input: string \| Locator, timeout?: number): Promise<void>`   | Waits until element becomes checked.                                        |
| `waitForUnchecked` | `waitForUnchecked(input: string \| Locator, timeout?: number): Promise<void>` | Waits until element becomes unchecked.                                      |

#### Usage Example

```typescript
test('CheckboxActions Usage', async ({ pageActions }) => {
  const checkboxActions = new CheckboxActions(pageActions);

  await checkboxActions.check('#terms-checkbox');
  await checkboxActions.setChecked('#newsletter', false);

  const isAgreed = await checkboxActions.isChecked('#terms-checkbox');
});
```

---

### 6. `WaitActions`

Provides explicit waiting methods for element states, text visibility, element counts, navigation, load states, and custom polling predicates.

#### Key Methods

| Method               | Signature                                                                                                                 | Description                                     |
| :------------------- | :------------------------------------------------------------------------------------------------------------------------ | :---------------------------------------------- |
| `waitForVisible`     | `waitForVisible(input: string \| Locator, timeout?: number): Promise<void>`                                               | Waits until element becomes visible.            |
| `waitForHidden`      | `waitForHidden(input: string \| Locator, timeout?: number): Promise<void>`                                                | Waits until element becomes hidden or detached. |
| `waitForAttached`    | `waitForAttached(input: string \| Locator, timeout?: number): Promise<void>`                                              | Waits until element is attached in DOM.         |
| `waitForDetached`    | `waitForDetached(input: string \| Locator, timeout?: number): Promise<void>`                                              | Waits until element is detached from DOM.       |
| `waitForEnabled`     | `waitForEnabled(input: string \| Locator, timeout?: number): Promise<void>`                                               | Waits until element is enabled.                 |
| `waitForDisabled`    | `waitForDisabled(input: string \| Locator, timeout?: number): Promise<void>`                                              | Waits until element is disabled.                |
| `waitForValue`       | `waitForValue(input: string \| Locator, value: string \| RegExp, timeout?: number): Promise<void>`                        | Waits until input contains specified value.     |
| `waitForText`        | `waitForText(text: string \| RegExp, timeout?: number): Promise<void>`                                                    | Waits until visible text appears on page.       |
| `waitForCount`       | `waitForCount(input: string \| Locator, count: number, timeout?: number): Promise<void>`                                  | Waits until locator matches expected count.     |
| `waitForUrlContains` | `waitForUrlContains(urlPart: string, timeout?: number): Promise<void>`                                                    | Waits until URL contains substring.             |
| `waitForNavigation`  | `waitForNavigation(urlPattern: string \| RegExp, timeout?: number): Promise<void>`                                        | Waits for URL pattern navigation.               |
| `waitForLoadState`   | `waitForLoadState(state?: 'load' \| 'domcontentloaded' \| 'networkidle', timeout?: number): Promise<void>`                | Waits for target page load state.               |
| `waitForPageLoad`    | `waitForPageLoad(timeout?: number): Promise<void>`                                                                        | Waits for `domcontentloaded` load state.        |
| `waitForFunction`    | `waitForFunction(fn: () => boolean \| Promise<boolean>, options?: { timeout?: number, polling?: number }): Promise<void>` | Polls custom predicate function until `true`.   |
| `sleep`              | `sleep(milliseconds: number): Promise<void>`                                                                              | Pauses execution (hard wait).                   |

#### Usage Example

```typescript
test('WaitActions Usage', async ({ waitActions }) => {
  await waitActions.waitForVisible('#loading-spinner');
  await waitActions.waitForHidden('#loading-spinner');
  await waitActions.waitForUrlContains('/dashboard');
  await waitActions.waitForText('Welcome back');
});
```

---

### 7. `LocatorHelper`

Static helper class for resolving Playwright `Locator` objects using Playwright's `getBy*` strategies or string selectors.

#### Key Methods

| Method                    | Signature                                                                                                            | Description                                                   |
| :------------------------ | :------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------ |
| `getLocator`              | `getLocator(sourcePage: PageActions \| Page, input: string \| Locator): Locator`                                     | Resolves string selector to Locator or returns Locator as-is. |
| `getLocatorByTestId`      | `getLocatorByTestId(sourcePage: PageActions \| Page, testId: string \| RegExp, attributeName?: string): Locator`     | Resolves locator by `data-testid` (or custom attribute).      |
| `getLocatorByText`        | `getLocatorByText(sourcePage: PageActions \| Page, text: string \| RegExp): Locator`                                 | Resolves locator matching text.                               |
| `getLocatorByLabel`       | `getLocatorByLabel(sourcePage: PageActions \| Page, text: string \| RegExp): Locator`                                | Resolves locator matching associated label.                   |
| `getLocatorByPlaceholder` | `getLocatorByPlaceholder(sourcePage: PageActions \| Page, text: string \| RegExp): Locator`                          | Resolves locator matching placeholder text.                   |
| `getLocatorByTitle`       | `getLocatorByTitle(sourcePage: PageActions \| Page, text: string \| RegExp): Locator`                                | Resolves locator matching title attribute.                    |
| `getLocatorByAltText`     | `getLocatorByAltText(sourcePage: PageActions \| Page, text: string \| RegExp): Locator`                              | Resolves locator matching image alt text.                     |
| `getLocatorByRole`        | `getLocatorByRole(sourcePage: PageActions \| Page, role: ARIA_ROLE, options?: { name?: string \| RegExp }): Locator` | Resolves locator matching ARIA role.                          |
| `getAllLocators`          | `getAllLocators(sourcePage: PageActions \| Page, input: string \| Locator): Promise<Locator[]>`                      | Returns array of all matching locators.                       |

#### Usage Example

```typescript
import { LocatorHelper } from '@helper/actions/LocatorHelper.js';

test('LocatorHelper Usage', async ({ pageActions, page }) => {
  const submitBtn = LocatorHelper.getLocatorByRole(page, 'button', { name: 'Submit' });
  await submitBtn.click();

  const userField = LocatorHelper.getLocatorByTestId(pageActions, 'user-input');
  await userField.fill('testuser');
});
```

---

## End-to-End Test Examples

### Comprehensive Example using Fixtures

```typescript
import { test } from '@fixtures/UiFixture.js';
import { StepRunner } from '@helper/reporting/StepRunner.js';

test.describe('E-Commerce User Registration', () => {
  test('registers new user and completes checkout', async ({
    pageActions,
    waitActions,
    assertUtils,
    page,
  }) => {
    await StepRunner.run('Navigate to Registration Page', async () => {
      await pageActions.gotoURL('https://example.com/register', 'Registration Page');
    });

    await StepRunner.run('Fill Registration Form', async () => {
      await page.locator('#email').fill('john.doe@example.com');
      await page.locator('#password').fill('P@ssword123');
      await page.locator('#terms').check();
      await page.locator('#country').selectOption({ label: 'United States' });
      await page.locator('#submit-btn').click();
    });

    await StepRunner.run('Verify Registration Success', async () => {
      await waitActions.waitForUrlContains('/dashboard');
      await assertUtils.assertVisible('.welcome-banner', 'Welcome Banner', false, page);
      await assertUtils.assertPageTitle(pageActions, /Dashboard/, 'Dashboard Title');
    });
  });
});
```

import { test as baseTest, expect } from '@playwright/test';
import { AllureReporter } from '@helper/reporting/AllureReporter.js';
import { Logger } from '@logger';

/**
 * Extended Playwright Test Fixture with Automatic Allure Attachments
 *
 * NOTE FOR FUTURE EXPANSION:
 * To add Page Objects in the future, simply add them to the `TestFixtures` type
 * and extend the fixture object below!
 *
 * Example:
 * export type TestFixtures = {
 *   loginPage: LoginPage;
 *   homePage: HomePage;
 * };
 */
export type TestFixtures = {
  // Automatic fixture for failure screenshot & log attachment
  autoAttachAllureLogs: void;
};

export const test = baseTest.extend<TestFixtures>({
  autoAttachAllureLogs: [
    async ({ page }, use, testInfo) => {
      await use();

      // Automatically capture failure details upon test completion
      if (testInfo.status !== testInfo.expectedStatus) {
        Logger.error(`Test execution failed: ${testInfo.title}`);

        try {
          if (page && !page.isClosed()) {
            const screenshot = await page.screenshot({ fullPage: true });
            await AllureReporter.attachScreenshot(
              `Failure Screenshot - ${testInfo.title}`,
              screenshot
            );
          }
        } catch (err) {
          Logger.warn(`Could not capture failure screenshot: ${err}`);
        }
      }
    },
    { auto: true },
  ],
});

export { expect };

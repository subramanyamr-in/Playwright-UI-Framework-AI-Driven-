import '@config/PageSetup.js';
import { test as baseTest } from '@playwright/test';
import { AllureReporter } from '@helper/reporting/AllureReporter.js';
import { AssertUtils } from '@helper/assertions/AssertUtils.js';
import { PageActions } from '@helper/actions/PageActions.js';
import { WaitActions } from '@helper/actions/WaitActions.js';
import { AdminLoginPage } from '@pages/AdminLoginPage.js';
import { Logger } from '@logger';

export type UiFixtures = {
  autoAttachAllureLogs: void;
  pageActions: PageActions;
  assertUtils: typeof AssertUtils;
  waitActions: WaitActions;
  adminLoginPage: AdminLoginPage;
};

export const uiTest = baseTest.extend<UiFixtures>({
  pageActions: async ({ page, context }, use) => {
    Logger.info('Creating PageActions instance for test');
    const pageActions = new PageActions(page, context);
    await use(pageActions);
    Logger.info('PageActions fixture cleanup complete');
  },

  waitActions: async ({ pageActions }, use) => {
    Logger.info('Creating WaitActions instance for test');
    const waitActions = new WaitActions(pageActions);
    await use(waitActions);
    Logger.info('WaitActions fixture cleanup complete');
  },

  assertUtils: async ({}, use) => {
    Logger.info('Providing AssertUtils for test');
    await use(AssertUtils);
    Logger.info('AssertUtils fixture cleanup complete');
  },

  adminLoginPage: async ({ pageActions }, use) => {
    Logger.info('Creating AdminLoginPage fixture instance');
    const adminLoginPage = new AdminLoginPage(pageActions);
    await use(adminLoginPage);
  },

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

export const test = uiTest;
export { expect } from '@playwright/test';
export { AssertUtils } from '@helper/assertions/AssertUtils.js';
export { PageActions } from '@helper/actions/PageActions.js';
export { WaitActions } from '@helper/actions/WaitActions.js';
export { AdminLoginPage } from '@pages/AdminLoginPage.js';

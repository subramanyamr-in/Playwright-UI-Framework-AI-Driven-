import { test } from '@fixtures/UiFixture.js';
import { Epic, Feature, Severity } from '@enums';
import { AdminTestData } from '@test-data';

test.describe('OrangeHRM Admin Login Tests', () => {
  test('verify admin login page navigation @P1 @smoke', async ({ adminLoginPage, assertUtils }) => {
    test.info().annotations.push({ type: 'epic', description: Epic.AUTHENTICATION });
    test.info().annotations.push({ type: 'feature', description: Feature.LOGIN });
    test.info().annotations.push({ type: 'severity', description: Severity.CRITICAL });

    await adminLoginPage.navigateTo(AdminTestData.getLoginUrl());
    const isHeadingVisible = await adminLoginPage.isLoginHeadingVisible();
    await assertUtils.assertTrue(isHeadingVisible, 'Login heading is visible');
  });

  test('verify successful admin login using environment credentials @P1 @smoke', async ({
    adminLoginPage,
    assertUtils,
  }) => {
    test.info().annotations.push({ type: 'epic', description: Epic.AUTHENTICATION });
    test.info().annotations.push({ type: 'feature', description: Feature.LOGIN });
    test.info().annotations.push({ type: 'severity', description: Severity.CRITICAL });

    const credentials = AdminTestData.getCredentials();

    await adminLoginPage.navigateTo(AdminTestData.getLoginUrl());
    await adminLoginPage.login(credentials.username, credentials.password);

    const isDashboardVisible = await adminLoginPage.isDashboardVisible();
    await assertUtils.assertTrue(
      isDashboardVisible,
      'Dashboard topbar header is visible after login'
    );
  });
});

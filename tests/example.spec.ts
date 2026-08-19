import { test } from '@fixtures/UiFixture.js';
import { AllureReporter, StepRunner } from '@helper/reporting/index.js';

test.describe('Playwright Documentation Portal', () => {
  test('has title and validates homepage metadata', async ({ pageActions, assertUtils }) => {
    await AllureReporter.attachMetadata({
      epic: 'Web UI Automation',
      feature: 'Documentation Homepage',
      story: 'Title Validation',
      severity: 'critical',
      owner: 'QA Automation Team',
      tags: ['SmokeTest', 'UI'],
      issues: [{ id: 'JIRA-101' }],
    });

    await StepRunner.run('Navigate to Playwright homepage', async () => {
      await pageActions.gotoURL('https://playwright.dev/', 'Playwright Homepage');
    });

    await StepRunner.run('Verify homepage title', async () => {
      await assertUtils.assertPageTitle(pageActions.getPage(), /Playwright/, 'Homepage Title');
    });

    await AllureReporter.attachJSON('Navigation Summary', {
      url: await pageActions.getCurrentUrl(),
      title: await pageActions.getTitle(),
      status: 'Passed',
    });
  });

  test('get started link navigates to installation guide', async ({
    pageActions,
    assertUtils,
    page,
  }) => {
    await AllureReporter.attachMetadata({
      epic: 'Web UI Automation',
      feature: 'Documentation Navigation',
      story: 'Get Started Flow',
      severity: 'normal',
      owner: 'QA Automation Team',
      tags: ['Regression', 'UI'],
      issues: [{ id: 'JIRA-102' }],
    });

    await StepRunner.run('Navigate to homepage', async () => {
      await pageActions.gotoURL('https://playwright.dev/', 'Playwright Homepage');
    });

    await StepRunner.run('Click Get Started link', async () => {
      await page.getByRole('link', { name: 'Get started' }).click();
    });

    await StepRunner.run('Verify Installation heading visibility', async () => {
      await assertUtils.assertVisible(
        page.getByRole('heading', { name: 'Installation' }),
        'Installation Heading'
      );
    });
  });
});

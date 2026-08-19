import { test, expect } from '@fixtures/index.js';
import { AllureReporter, StepRunner } from '@helper/reporting/index.js';

test.describe('Playwright Documentation Portal', () => {
  test('has title and validates homepage metadata', async ({ page }) => {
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
      await page.goto('https://playwright.dev/');
    });

    await StepRunner.run('Verify homepage title', async () => {
      await expect(page).toHaveTitle(/Playwright/);
    });

    await AllureReporter.attachJSON('Navigation Summary', {
      url: page.url(),
      title: await page.title(),
      status: 'Passed',
    });
  });

  test('get started link navigates to installation guide', async ({ page }) => {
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
      await page.goto('https://playwright.dev/');
    });

    await StepRunner.run('Click Get Started link', async () => {
      await page.getByRole('link', { name: 'Get started' }).click();
    });

    await StepRunner.run('Verify Installation heading visibility', async () => {
      await expect(page.getByRole('heading', { name: 'Installation' })).toBeVisible();
    });
  });
});

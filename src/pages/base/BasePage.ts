import type { BrowserContext, Locator, Page } from '@playwright/test';
import { PageActions } from '@helper/actions/PageActions.js';
import { UIActions } from '@helper/actions/UIActions.js';
import { WaitActions } from '@helper/actions/WaitActions.js';
import { Logger } from '@logger';

/**
 * Abstract Base Page Object Class.
 *
 * Serves as the foundation for all Page Object classes in the framework.
 * Encapsulates common page actions, locators, waits, and navigation functionality.
 */
export abstract class BasePage {
  protected readonly page: Page;
  protected readonly context?: BrowserContext;
  protected readonly pageActions: PageActions;
  protected readonly uiActions: UIActions;
  protected readonly waitActions: WaitActions;

  /**
   * Initializes a new BasePage instance.
   *
   * @param pageOrPageActions - Playwright Page or PageActions instance.
   * @param context - Optional Playwright BrowserContext instance if Page was passed directly.
   */
  constructor(pageOrPageActions: Page | PageActions, context?: BrowserContext) {
    if (pageOrPageActions instanceof PageActions) {
      this.pageActions = pageOrPageActions;
      this.page = pageOrPageActions.getPage();
    } else {
      this.page = pageOrPageActions;
      this.context = context;
      this.pageActions = new PageActions(pageOrPageActions, context!);
    }
    this.uiActions = new UIActions(this.pageActions);
    this.waitActions = new WaitActions(this.pageActions);
  }

  /**
   * Navigates to target path or absolute URL.
   * @param path - URL or path to navigate to.
   */
  public async navigateTo(path: string): Promise<void> {
    Logger.info(`Navigating to page path: ${path}`);
    await this.pageActions.gotoURL(path);
  }

  /**
   * Retrieves page document title.
   * @returns Page title string.
   */
  public async getTitle(): Promise<string> {
    return await this.pageActions.getTitle();
  }

  /**
   * Retrieves current page URL.
   * @returns URL string.
   */
  public async getUrl(): Promise<string> {
    return this.pageActions.getCurrentUrl();
  }

  /**
   * Reloads current page document.
   */
  public async reload(): Promise<void> {
    Logger.info('Reloading page');
    await this.pageActions.reloadPage();
  }

  /**
   * Creates or resolves a Playwright Locator for a given selector.
   * @param selector - CSS, XPath, or text selector.
   * @returns Playwright Locator.
   */
  public getLocator(selector: string): Locator {
    return this.page.locator(selector);
  }
}

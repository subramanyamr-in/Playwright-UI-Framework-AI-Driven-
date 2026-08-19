import { BasePage } from './base/BasePage.js';
import { AdminLoginPageLocators } from '@locators/AdminLoginPageLocators.js';
import { Logger } from '@logger';

/**
 * Page Object for Admin Login Page.
 */
export class AdminLoginPage extends BasePage {
  /**
   * Performs login operation with provided credentials.
   * @param username - Admin username.
   * @param password - Admin password.
   */
  public async login(username: string, password: string): Promise<void> {
    Logger.info(`Logging in with username: ${username}`);
    await this.uiActions.input.fill(AdminLoginPageLocators.USERNAME, username);
    await this.uiActions.input.fill(AdminLoginPageLocators.PASSWORD, password);
    await this.uiActions.element.click(AdminLoginPageLocators.LOGIN_BUTTON);
  }

  /**
   * Retrieves error message text if displayed on login failure.
   * @returns Error message string.
   */
  public async getErrorMessage(): Promise<string> {
    return await this.uiActions.element.text(AdminLoginPageLocators.ERROR_MESSAGE);
  }

  /**
   * Checks if login page heading is visible.
   * @returns True if login heading is displayed.
   */
  public async isLoginHeadingVisible(): Promise<boolean> {
    const locator = this.getLocator(AdminLoginPageLocators.LOGIN_HEADING).first();
    await locator.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
    return await locator.isVisible();
  }

  /**
   * Checks if dashboard topbar header is visible after successful login.
   * @returns True if dashboard heading is displayed.
   */
  public async isDashboardVisible(): Promise<boolean> {
    const locator = this.getLocator(AdminLoginPageLocators.DASHBOARD_HEADER).first();
    await locator.waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
    return await locator.isVisible();
  }
}

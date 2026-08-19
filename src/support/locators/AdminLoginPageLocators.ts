export class AdminLoginPageLocators {
  static readonly LOGIN_HEADING = 'h5.orangehrm-login-title, h5:has-text("Login")';
  static readonly USERNAME = 'input[name="username"]';
  static readonly PASSWORD = 'input[name="password"]';
  static readonly LOGIN_BUTTON = 'button[type="submit"]';
  static readonly ERROR_MESSAGE = '.oxd-alert-content-text, .oxd-alert--error';
  static readonly DASHBOARD_HEADER =
    'h6.oxd-topbar-header-breadcrumb-module, .oxd-topbar-header-title';
}

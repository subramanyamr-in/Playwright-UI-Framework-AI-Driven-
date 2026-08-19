/**
 * Interface representing Admin login credentials.
 */
export interface AdminLoginCredentials {
  username: string;
  password: string;
}

/**
 * Test data management for Admin authentication flows.
 */
export class AdminTestData {
  /**
   * Resolves login URL from environment configuration or default fallback.
   * @returns Formatted target login URL string.
   */
  public static getLoginUrl(): string {
    const baseUrl = process.env.UI_BASE_URL ?? 'https://opensource-demo.orangehrmlive.com';
    return `${baseUrl}/web/index.php/auth/login`;
  }

  /**
   * Resolves admin credentials from environment configuration or default fallbacks.
   * @returns AdminLoginCredentials object containing username and password.
   */
  public static getCredentials(): AdminLoginCredentials {
    return {
      username: process.env.ADMIN_USERNAME ?? 'Admin',
      password: process.env.ADMIN_PASSWORD ?? 'admin123',
    };
  }
}

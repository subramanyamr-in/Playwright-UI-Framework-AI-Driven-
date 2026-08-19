import { StringUtils } from './StringUtils.js';

/**
 * Interface representing customer booking mock test data.
 */
export interface CustomerTestData {
  firstname: string;
  lastname: string;
  email: string;
  phone: string;
}

/**
 * Utility class for generating dynamic test data objects for test cases.
 */
export class TestDataUtils {
  /**
   * Generates a random email address using timestamp and random string.
   * @param domain - Target email domain (default 'example.com').
   * @returns Random unique email string.
   */
  public static generateRandomEmail(domain: string = 'example.com'): string {
    const randomPrefix = StringUtils.generateRandomString(6).toLowerCase();
    const timestamp = Date.now();
    return `test_${randomPrefix}_${timestamp}@${domain}`;
  }

  /**
   * Generates mock customer details for booking form tests.
   * @returns CustomerTestData object with firstname, lastname, email, and phone.
   */
  public static generateCustomerData(): CustomerTestData {
    const randomSuffix = StringUtils.generateRandomString(4);
    return {
      firstname: `TestUser_${randomSuffix}`,
      lastname: `Automation_${randomSuffix}`,
      email: TestDataUtils.generateRandomEmail(),
      phone: `555${StringUtils.generateRandomNumericString(7)}`,
    };
  }
}

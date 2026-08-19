/**
 * Utility class for string generation, formatting, and manipulation.
 */
export class StringUtils {
  /**
   * Generates a random alphanumeric string of specified length.
   * @param length - Length of random string to generate (default 8).
   * @returns Random string.
   */
  public static generateRandomString(length: number = 8): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      const randomIndex = Math.floor(Math.random() * chars.length);
      result += chars.charAt(randomIndex);
    }
    return result;
  }

  /**
   * Generates a random numeric string of specified length.
   * @param length - Length of numeric string to generate (default 10).
   * @returns Random numeric string.
   */
  public static generateRandomNumericString(length: number = 10): string {
    const chars = '0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      const randomIndex = Math.floor(Math.random() * chars.length);
      result += chars.charAt(randomIndex);
    }
    return result;
  }

  /**
   * Converts string to URL-friendly slug.
   * @param text - Input text string.
   * @returns Lowercase slug string.
   */
  public static slugify(text: string): string {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
}

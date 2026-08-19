import { Logger } from '@logger';

/**
 * Utility class providing common date manipulation and formatting functions.
 */
export class DateUtils {
  /**
   * Formats a date object into an ISO date string (YYYY-MM-DD).
   * @param date - Optional Date object (defaults to current date).
   * @returns Formatted date string (YYYY-MM-DD).
   */
  public static formatDateToYYYYMMDD(date: Date = new Date()): string {
    const isoString = date.toISOString().split('T')[0];
    return isoString ?? '';
  }

  /**
   * Adds specified number of days to a date.
   * @param days - Number of days to add (can be negative to subtract).
   * @param baseDate - Starting Date object (defaults to current date).
   * @returns New Date object offset by the specified number of days.
   */
  public static addDays(days: number, baseDate: Date = new Date()): Date {
    const result = new Date(baseDate);
    result.setDate(result.getDate() + days);
    return result;
  }

  /**
   * Returns current epoch timestamp in milliseconds.
   * @returns Timestamp number.
   */
  public static getTimestamp(): number {
    return Date.now();
  }

  /**
   * Formats date for booking reservations (e.g. YYYY-MM-DD format).
   * @param offsetDays - Number of days relative to today.
   * @returns Formatted date string (YYYY-MM-DD).
   */
  public static getBookingDate(offsetDays: number = 0): string {
    const targetDate = DateUtils.addDays(offsetDays);
    const formatted = DateUtils.formatDateToYYYYMMDD(targetDate);
    Logger.debug(`Generated booking date with offset ${offsetDays}: ${formatted}`);
    return formatted;
  }
}

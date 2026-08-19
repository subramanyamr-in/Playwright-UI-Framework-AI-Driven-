import fs from 'fs';
import path from 'path';
import winston from 'winston';
import type { TransformableInfo } from 'logform';
import { PathConstants, SetupConstants } from '@constants';

/**
 * Resolves and ensures existence of the log output directory.
 */
function getLogDirectory(): string {
  const baseFolder = process.env.REPORT_ROOT || path.join(process.cwd(), 'reports');

  if (!process.env.REPORT_ROOT) {
    console.warn('REPORT_ROOT is not set, falling back to %s', baseFolder);
  }

  const logDir = path.join(baseFolder, PathConstants.LOG_FOLDER_PATH);

  if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir, { recursive: true });
  }

  return logDir;
}

const logDir = getLogDirectory();
const currentTimeStamp = new Date().toISOString().slice(0, 19).replace(/[-:]/g, '');
const colorizer = winston.format.colorize({ all: true });

/**
 * Console log formatter for Winston.
 */
const consoleFormat = winston.format.printf(({ timestamp, level, message }: TransformableInfo) => {
  const coloredLevel = colorizer.colorize(level, level.toUpperCase());
  return `${timestamp} [${coloredLevel}]: ${message}`;
});

/**
 * Centralized Application Logger wrapper around Winston.
 */
export class Logger {
  // ---------------------------------------------------------------------------
  // Private Members & Helpers
  // ---------------------------------------------------------------------------

  private static readonly logger = winston.createLogger({
    level: process.env.LOG_LEVEL || SetupConstants.INFO,
    format: winston.format.combine(
      winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
      winston.format.errors({ stack: true }),
      consoleFormat
    ),
    transports: [
      new winston.transports.Console(),
      new winston.transports.File({
        filename: path.join(logDir, `testLog_${currentTimeStamp}.log`),
        level: 'debug',
      }),
    ],
  });

  private static formatMessage(message: string, context?: Record<string, unknown>): string {
    if (!context || Object.keys(context).length === 0) {
      return message;
    }

    return `${message} ${JSON.stringify(context)}`;
  }

  // ---------------------------------------------------------------------------
  // Standard Logging Methods
  // ---------------------------------------------------------------------------

  static debug(message: string, context?: Record<string, unknown>): void {
    this.logger.debug(this.formatMessage(message, context));
  }

  static info(message: string, context?: Record<string, unknown>): void {
    this.logger.info(this.formatMessage(message, context));
  }

  static warn(message: string, context?: Record<string, unknown>): void {
    this.logger.warn(this.formatMessage(message, context));
  }

  static error(message: string, context?: Record<string, unknown>): void {
    this.logger.error(this.formatMessage(message, context));
  }

  // ---------------------------------------------------------------------------
  // Specialized & Console-only Methods
  // ---------------------------------------------------------------------------

  static step(message: string): void {
    this.logger.info(`[STEP] ${message}`);
  }

  static consoleOnly(message: string): void {
    const timestamp = new Date().toISOString();
    const coloredTimestamp = colorizer.colorize('silly', timestamp);
    const coloredLevel = colorizer.colorize('info', 'INFO');

    console.log(`${coloredTimestamp} [${coloredLevel}]: [CONSOLE-ONLY] ${message}`);
  }

  // ---------------------------------------------------------------------------
  // Test Suite Lifecycle Methods
  // ---------------------------------------------------------------------------

  static initTestSuite(name: string): void {
    this.logger.info(`=== Starting Test Suite: ${name} ===`);
  }

  static termTestSuite(name: string): void {
    this.logger.info(`=== Completed Test Suite: ${name} ===`);
    this.logger.info(SetupConstants.LOGGER_LINE_SEPARATOR);
  }

  static initTest(name: string): void {
    this.logger.info(`-- Start Test: ${name}`);
  }

  static termTest(name: string): void {
    this.logger.info(`-- End Test: ${name}`);
    this.logger.info(SetupConstants.LOGGER_LINE_SEPARATOR);
  }
}

export const logger = Logger;

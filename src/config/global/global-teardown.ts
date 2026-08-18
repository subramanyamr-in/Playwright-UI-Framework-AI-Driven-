import { logger } from '@logger';

export default async function globalTeardown(): Promise<void> {
  logger.info('══════════════════════════════════════════════════════════=========═');
  logger.info('Global Teardown - Playwright Test Automation Framework Run Completed');
  logger.info('══════════════════════════════════════════════════════════=========═');
}

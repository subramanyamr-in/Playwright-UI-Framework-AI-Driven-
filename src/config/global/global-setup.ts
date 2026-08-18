import { logger } from '@logger';

export default async function globalSetup(): Promise<void> {
  logger.info('══════════════════════════════════════════════════════════====═');
  logger.info('Global Setup - Playwright Test Automation Framework Run Started');
  logger.info('══════════════════════════════════════════════════════════====═');
}

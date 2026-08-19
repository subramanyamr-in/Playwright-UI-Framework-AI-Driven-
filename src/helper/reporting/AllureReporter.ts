import * as allure from 'allure-js-commons';
import { test } from '@playwright/test';
import fs from 'fs';
import { Logger } from '@logger';
import type { TestMetadataOptions } from './AllureMeta.js';

export class AllureReporter {
  /**
   * Attach metadata (epic, feature, story, severity, etc.) to the test run.
   */
  static async attachMetadata(meta: TestMetadataOptions): Promise<void> {
    if (meta.epic) {
      await allure.epic(meta.epic);
    }
    if (meta.feature) {
      await allure.feature(meta.feature);
    }

    if (meta.story) {
      const stories = Array.isArray(meta.story) ? meta.story : [meta.story];
      for (const s of stories) {
        await allure.story(s);
      }
    }

    if (meta.severity) {
      await allure.severity(meta.severity);
    }

    if (meta.owner) {
      await allure.owner(meta.owner);
    }

    if (meta.component) {
      await allure.label('component', meta.component);
    }

    if (meta.tags?.length) {
      await allure.tags(...meta.tags);
    }

    if (meta.issues?.length) {
      for (const issue of meta.issues) {
        if (issue.url) {
          await allure.issue(issue.url, issue.id);
        } else {
          await allure.label('issue', issue.id);
        }
      }
    }

    if (meta.tmsLinks?.length) {
      for (const tms of meta.tmsLinks) {
        if (tms.url) {
          await allure.tms(tms.url, tms.id);
        } else {
          await allure.label('tms', tms.id);
        }
      }
    }

    if (meta.description) {
      await allure.description(meta.description);
    }

    Logger.info(
      `Allure metadata attached: ${meta.epic || ''} > ${meta.feature || ''} > ${
        Array.isArray(meta.story) ? meta.story.join(', ') : meta.story || ''
      }`
    );
  }

  /**
   * Create a step in Allure report
   */
  static async step<T>(name: string, body: () => Promise<T>): Promise<T> {
    Logger.info(`📍 STEP: ${name}`);
    return await test.step(name, body);
  }

  /**
   * Attach screenshot to Allure report
   */
  static async attachScreenshot(name: string, screenshot: Buffer | string): Promise<void> {
    try {
      let buffer: Buffer;

      if (typeof screenshot === 'string') {
        buffer = fs.readFileSync(screenshot);
      } else {
        buffer = screenshot;
      }

      await test.info().attach(name, {
        body: buffer,
        contentType: 'image/png',
      });

      Logger.info(`Screenshot attached: ${name}`);
    } catch (error) {
      Logger.error(`Failed to attach screenshot: ${error}`);
    }
  }

  /**
   * Attach video to Allure report
   */
  static async attachVideo(name: string, videoPath: string): Promise<void> {
    try {
      if (!fs.existsSync(videoPath)) {
        Logger.warn(`Video file not found: ${videoPath}`);
        return;
      }

      const stats = fs.statSync(videoPath);
      const fileSizeMB = stats.size / (1024 * 1024);

      if (fileSizeMB > 50) {
        Logger.warn(
          `Video file too large (${fileSizeMB.toFixed(2)}MB), skipping attachment: ${videoPath}`
        );
        await AllureReporter.attachText(
          'video-location',
          `Video too large to attach. Location: ${videoPath}`
        );
        return;
      }

      const videoBuffer = fs.readFileSync(videoPath);

      await test.info().attach(name, {
        body: videoBuffer,
        contentType: 'video/webm',
      });

      Logger.info(`Video attached: ${name} (${fileSizeMB.toFixed(2)}MB)`);
    } catch (error) {
      Logger.error(`Failed to attach video: ${error}`);
    }
  }

  /**
   * Attach text content to Allure report
   */
  static async attachText(name: string, content: string): Promise<void> {
    try {
      await test.info().attach(name, {
        body: content,
        contentType: 'text/plain',
      });

      Logger.info(`Text attached: ${name}`);
    } catch (error) {
      Logger.error(`Failed to attach text: ${error}`);
    }
  }

  /**
   * Attach JSON data to Allure report
   */
  static async attachJSON(name: string, data: unknown): Promise<void> {
    try {
      const jsonString = JSON.stringify(data, null, 2);

      await test.info().attach(name, {
        body: jsonString,
        contentType: 'application/json',
      });

      Logger.info(`JSON attached: ${name}`);
    } catch (error) {
      Logger.error(`Failed to attach JSON: ${error}`);
    }
  }

  /**
   * Attach HTML content to Allure report
   */
  static async attachHTML(name: string, html: string): Promise<void> {
    try {
      await test.info().attach(name, {
        body: html,
        contentType: 'text/html',
      });

      Logger.info(`HTML attached: ${name}`);
    } catch (error) {
      Logger.error(`Failed to attach HTML: ${error}`);
    }
  }

  /**
   * Attach CSV data to Allure report
   */
  static async attachCSV(
    name: string,
    data: Array<Record<string, unknown>> | string
  ): Promise<void> {
    try {
      let csvContent: string;

      if (typeof data === 'string') {
        csvContent = data;
      } else {
        const headers = Object.keys(data[0] || {});
        const rows = data.map((obj) => headers.map((h) => obj[h]).join(','));
        csvContent = [headers.join(','), ...rows].join('\n');
      }

      await test.info().attach(name, {
        body: csvContent,
        contentType: 'text/csv',
      });

      Logger.info(`CSV attached: ${name}`);
    } catch (error) {
      Logger.error(`Failed to attach CSV: ${error}`);
    }
  }

  /**
   * Add a link to Allure report
   */
  static async addLink(name: string, url: string): Promise<void> {
    await allure.link(url, name);
    Logger.info(`Link added: ${name} -> ${url}`);
  }

  /**
   * Add an issue link to Allure report
   */
  static async addIssue(issueId: string, url?: string): Promise<void> {
    if (url) {
      await allure.issue(url, issueId);
    } else {
      await allure.label('issue', issueId);
    }

    Logger.info(`Issue linked: ${issueId}`);
  }

  /**
   * Add a test management system link
   */
  static async addTMS(tmsId: string, url?: string): Promise<void> {
    if (url) {
      await allure.tms(url, tmsId);
    } else {
      await allure.label('tms', tmsId);
    }

    Logger.info(`TMS linked: ${tmsId}`);
  }

  /**
   * Add description to test
   */
  static async addDescription(description: string): Promise<void> {
    await allure.description(description);
  }

  /**
   * Add tags to test
   */
  static async addTags(tags: string[]): Promise<void> {
    if (tags.length) {
      await allure.tags(...tags);
    }
  }

  /**
   * Log environment information to Logger.
   */
  static logEnvironmentInfo(): void {
    Logger.info(`Environment: ${process.env.NODE_ENV || 'local'}`);
    Logger.info(`Platform: ${process.platform}`);
    Logger.info(`Node Version: ${process.version}`);
  }
}

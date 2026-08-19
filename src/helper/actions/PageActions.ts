import { Logger } from '@logger';
import type {
  BrowserContext,
  Frame,
  FrameLocator,
  Locator,
  Page,
  Response,
} from '@playwright/test';

/**
 * Helper class wrapping Playwright Page and BrowserContext actions with built-in logging and error handling.
 */
export class PageActions {
  private page: Page;
  private context: BrowserContext;
  private storedPage: Page | null = null;

  /**
   * Initializes a new instance of PageActions.
   * @param page - Playwright Page instance.
   * @param context - Playwright BrowserContext instance.
   */
  constructor(page: Page, context: BrowserContext) {
    this.page = page;
    this.context = context;
    Logger.debug(`PageActions instance created`);
  }

  /**
   * Gets the active Playwright Page instance.
   * @returns The active Page instance.
   * @throws Error if the page has already been closed.
   */
  public getPage(): Page {
    if (typeof this.page.isClosed === 'function' && this.page.isClosed()) {
      throw new Error('Cannot access the page: the Playwright page has already been closed.');
    }
    return this.page;
  }

  /**
   * Sets a new active Page instance.
   * @param pageInstance - The Playwright Page instance to set as active.
   * @throws Error if the provided page is closed.
   */
  public setPage(pageInstance: Page): void {
    if (typeof pageInstance.isClosed === 'function' && pageInstance.isClosed()) {
      throw new Error('Cannot set the page: the provided Playwright page has already been closed.');
    }
    Logger.debug(`Switching to page: ${pageInstance.url()}`);
    this.page = pageInstance;
  }

  /**
   * Gets the active BrowserContext instance.
   * @returns The current BrowserContext instance.
   */
  public getContext(): BrowserContext {
    return this.context;
  }

  /**
   * Sets a new BrowserContext instance.
   * @param contextInstance - The BrowserContext instance to set.
   */
  public setContext(contextInstance: BrowserContext): void {
    this.context = contextInstance;
  }

  /**
   * Gets the total number of open pages/tabs in the current browser context.
   * @returns Count of active pages in context.
   */
  public get pageCount(): number {
    return this.context.pages().length;
  }

  /**
   * Navigates to the specified URL.
   * @param url - Target URL to navigate to.
   * @param description - Description of the page/URL for logging.
   */
  public async gotoURL(url: string, description: string = 'URL'): Promise<void> {
    try {
      Logger.info(`Navigating to ${description}: ${url}`);
      if (typeof this.page.isClosed === 'function' && this.page.isClosed()) {
        throw new Error(
          'Cannot navigate to the provided URL because the Playwright page has already been closed.'
        );
      }
      await this.page.goto(url, { timeout: 30000, waitUntil: 'domcontentloaded' });
    } catch (error) {
      Logger.error(`Failed to navigate to ${description}: ${error}`);
      throw new Error(`Failed to navigate to the URL:${description} Error: ${error}`, {
        cause: error,
      });
    }
  }

  /**
   * Reloads the current page until domcontentloaded state.
   */
  public async reloadPage(): Promise<void> {
    Logger.info('Reloading page');
    await this.page.reload({ waitUntil: 'domcontentloaded' });
  }

  /**
   * Navigates back in browser history.
   */
  public async goBack(): Promise<void> {
    Logger.info('Navigating back');
    await this.page.goBack({ waitUntil: 'domcontentloaded' });
  }

  /**
   * Navigates forward in browser history.
   */
  public async goForward(): Promise<void> {
    Logger.info('Navigating forward');
    await this.page.goForward({ waitUntil: 'domcontentloaded' });
  }

  /**
   * Gets the current page URL.
   * @returns Current URL string.
   */
  public async getCurrentUrl(): Promise<string> {
    Logger.info('Getting current page URL');
    return this.getPage().url();
  }

  /**
   * Gets the document title of the active page.
   * @returns Page title string.
   */
  public async getTitle(): Promise<string> {
    Logger.info('Getting page title');
    return await this.getPage().title();
  }

  /**
   * Gets the full HTML content of the active page.
   * @returns HTML string content.
   */
  public async getPageContent(): Promise<string> {
    Logger.info('Getting page content');
    return await this.getPage().content();
  }

  /**
   * Waits for the page to navigate to a matching URL pattern.
   * @param urlPattern - URL string or RegExp to match.
   * @param timeout - Maximum wait time in milliseconds (default 30000ms).
   */
  public async waitForNavigation(
    urlPattern: string | RegExp,
    timeout: number = 30000
  ): Promise<void> {
    Logger.info(`Waiting for navigation to: ${urlPattern}`);
    await this.page.waitForURL(urlPattern, { timeout });
  }

  /**
   * Waits for a specific page load state.
   * @param state - Target load state ('domcontentloaded' | 'load' | 'networkidle').
   * @param timeout - Maximum wait time in milliseconds (default 30000ms).
   */
  public async waitForLoadState(
    state: 'domcontentloaded' | 'load' | 'networkidle' = 'networkidle',
    timeout: number = 30000
  ): Promise<void> {
    Logger.info(`Waiting for page load state: ${state}`);
    await this.getPage().waitForLoadState(state, { timeout });
  }

  /**
   * Waits for a network response matching the given URL pattern.
   * @param urlOrRegExp - Target URL string or RegExp pattern to match response.
   * @param timeout - Timeout in milliseconds (default 30000ms).
   * @returns Playwright Response object.
   */
  public async waitForResponse(
    urlOrRegExp: string | RegExp,
    timeout: number = 30000
  ): Promise<Response> {
    Logger.info(`Waiting for response matching: ${urlOrRegExp}`);
    return await this.getPage().waitForResponse(urlOrRegExp, { timeout });
  }

  /**
   * Sets the viewport size of the active page.
   * @param width - Viewport width in pixels.
   * @param height - Viewport height in pixels.
   */
  public async resizePage(width: number, height: number): Promise<void> {
    Logger.info(`Resizing page to ${width}x${height}`);
    await this.getPage().setViewportSize({ width, height });
  }

  /**
   * Opens a new browser page/tab in the current context.
   * @returns Newly created Page instance.
   */
  public async openNewPage(): Promise<Page> {
    Logger.info('Opening new page');
    return await this.context.newPage();
  }

  /**
   * Switches active page reference to the specified window/tab index (1-based).
   * @param winNum - 1-based page window index.
   */
  public async switchPage(winNum: number): Promise<void> {
    const timeout = 10000;
    const startTime = Date.now();

    Logger.info(`Switching to page ${winNum}`);

    while (this.pageCount < winNum && Date.now() - startTime < timeout) {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }

    if (this.pageCount < winNum) {
      throw new Error(
        `Page ${winNum} not found after ${timeout}ms. Current pages: ${this.pageCount}`
      );
    }

    const pageInstance = this.context.pages()[winNum - 1];
    if (!pageInstance) {
      throw new Error(`Page ${winNum} not found in browser context`);
    }
    await pageInstance.waitForLoadState('domcontentloaded');
    this.setPage(pageInstance);

    Logger.info(`Switched to page ${winNum}: ${pageInstance.url()}`);
  }

  /**
   * Clicks an element that triggers a new page open, and switches active page to the newly opened tab.
   * @param selector - Selector of the element to click.
   */
  public async switchPageAction(selector: string): Promise<void> {
    this.storedPage = this.page;
    Logger.info(`Clicking element to open new page: ${selector}`);

    const [newPage] = await Promise.all([
      this.context.waitForEvent('page'),
      this.page.locator(selector).click(),
    ]);

    await newPage.waitForLoadState('domcontentloaded');
    this.setPage(newPage);
    Logger.info(`Switched to new page: ${newPage.url()}`);
  }

  /**
   * Switches active page back to the default (first or stored) page tab.
   */
  public async switchToDefaultPage(): Promise<void> {
    Logger.info('Switching to default page');

    if (this.storedPage) {
      await this.storedPage.bringToFront();
      this.setPage(this.storedPage);
      this.storedPage = null;
      return;
    }

    const defaultPage = this.context.pages()[0];
    if (defaultPage) {
      await defaultPage.bringToFront();
      this.setPage(defaultPage);
    }
  }

  /**
   * Closes the specified window index (1-based) or the active page if unsupplied.
   * @param winNum - Optional 1-based window index to close.
   */
  public async closePage(winNum?: number): Promise<void> {
    Logger.info(winNum ? `Closing page ${winNum}` : 'Closing active page');
    if (!winNum) {
      await this.page?.close();
      return;
    }

    const totalPages = this.pageCount;
    const pageToClose = this.context.pages()[winNum - 1];

    await pageToClose?.close();

    if (totalPages > 1) {
      await this.switchToDefaultPage();
    }
  }

  /**
   * Creates a FrameLocator for matching iframe elements.
   * @param selector - CSS selector or frame locator string.
   * @returns Playwright FrameLocator object.
   */
  public getFrameLocator(selector: string): FrameLocator {
    Logger.info(`Getting frame locator: ${selector}`);
    if (typeof this.page.isClosed === 'function' && this.page.isClosed()) {
      throw new Error('Cannot get frame locator: the Playwright page has already been closed.');
    }
    return this.getPage().frameLocator(selector);
  }

  /**
   * Finds a frame matching the specified name, URL, or selector.
   * @param frameSelector - Frame name, selector string, or frame matching object.
   * @returns Frame instance or null if not found.
   */
  public getFrame(frameSelector: string | { name?: string; url?: string | RegExp }): Frame | null {
    Logger.info(
      `Getting frame: ${typeof frameSelector === 'string' ? frameSelector : JSON.stringify(frameSelector)}`
    );
    if (typeof this.page.isClosed === 'function' && this.page.isClosed()) {
      throw new Error('Cannot get frame: the Playwright page has already been closed.');
    }
    return this.getPage().frame(frameSelector);
  }

  /**
   * Switches the active page reference to target an iframe's content as a Page.
   * @param selector - Selector for the iframe element.
   */
  public async switchToFrameAsPage(selector: string): Promise<void> {
    Logger.info(`Switching to iframe: ${selector}`);
    const iframeLocator: Locator = this.getPage().locator(selector);
    await iframeLocator.waitFor({ state: 'attached', timeout: 10000 });

    const iframeHandle = await iframeLocator.elementHandle();
    const iframeContent = await iframeHandle?.contentFrame();

    if (!iframeContent) {
      throw new Error(`Could not get iframe content for selector: ${selector}`);
    }

    if (iframeContent.isDetached()) {
      throw new Error(`Target iframe is detached for selector: ${selector}`);
    }

    this.storedPage = this.page;
    this.page = iframeContent as unknown as Page;
  }

  /**
   * Clears session cookies, localStorage, and sessionStorage.
   */
  public async clearSession(): Promise<void> {
    Logger.info('Clearing session cookies and storage');
    await this.context.clearCookies();
    await this.page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
  }

  /**
   * Pauses test execution for interactive debugging in Playwright inspector.
   */
  public async pauseExecution(): Promise<void> {
    Logger.warn('Test execution paused');
    // eslint-disable-next-line playwright/no-page-pause
    await this.page?.pause();
  }

  /**
   * Takes a screenshot of the active page.
   * @param path - Optional file path to save screenshot.
   * @param fullPage - Whether to capture full scrollable page (default true).
   * @returns Image buffer.
   */
  public async takeScreenshot(path?: string, fullPage: boolean = true): Promise<Buffer> {
    Logger.info(path ? `Taking screenshot: ${path}` : 'Taking screenshot');
    return await this.getPage().screenshot({
      ...(path ? { path } : {}),
      fullPage,
      type: 'png',
    });
  }

  /**
   * Takes a screenshot of a specific element.
   * @param selector - Selector of element to capture.
   * @param path - Optional file path to save screenshot.
   * @returns Image buffer.
   */
  public async takeElementScreenshot(selector: string, path?: string): Promise<Buffer> {
    Logger.info(
      path
        ? `Taking element screenshot of ${selector}: ${path}`
        : `Taking element screenshot of ${selector}`
    );
    return await this.getPage()
      .locator(selector)
      .screenshot(path ? { path } : {});
  }

  /**
   * Registers a one-time dialog event listener to handle alerts, confirms, or prompts.
   * @param action - Action to perform on dialog ('accept' | 'dismiss').
   * @param promptText - Optional text to enter into prompt dialog.
   */
  public handleDialog(action: 'accept' | 'dismiss' = 'accept', promptText?: string): void {
    Logger.info(
      `Setting up dialog handler action: ${action}${promptText ? ` with prompt text: ${promptText}` : ''}`
    );
    this.getPage().once('dialog', async (dialog) => {
      if (action === 'accept') {
        await dialog.accept(promptText);
      } else {
        await dialog.dismiss();
      }
    });
  }

  /**
   * Registers a listener for browser console messages.
   * @param callback - Callback function receiving console message object.
   */
  public onConsole(callback: (msg: any) => void): void {
    Logger.info('Registering browser console listener');
    this.getPage().on('console', callback);
  }

  /**
   * Waits for a browser console message matching the specified pattern.
   * @param pattern - String substring or RegExp pattern to match in log.
   * @param timeout - Timeout in milliseconds (default 30000ms).
   * @returns Matching log message text.
   */
  public async waitForConsoleMessage(
    pattern: string | RegExp,
    timeout: number = 30000
  ): Promise<string> {
    Logger.info(`Waiting for console message matching: ${pattern}`);
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        reject(new Error(`Timed out after ${timeout}ms waiting for console message: ${pattern}`));
      }, timeout);

      const handler = (msg: any) => {
        const text = msg.text();
        const matches = typeof pattern === 'string' ? text.includes(pattern) : pattern.test(text);
        if (matches) {
          clearTimeout(timer);
          this.getPage().off('console', handler);
          resolve(text);
        }
      };

      this.getPage().on('console', handler);
    });
  }

  /**
   * Scrolls the page to the bottom.
   */
  public async scrollToBottom(): Promise<void> {
    Logger.info('Scrolling to bottom of page');
    await this.getPage().evaluate('window.scrollTo(0, document.body.scrollHeight)');
  }

  /**
   * Scrolls the page to the top.
   */
  public async scrollToTop(): Promise<void> {
    Logger.info('Scrolling to top of page');
    await this.getPage().evaluate('window.scrollTo(0, 0)');
  }

  /**
   * Scrolls the page by X and Y pixel offsets.
   * @param x - Horizontal scroll offset in pixels.
   * @param y - Vertical scroll offset in pixels.
   */
  public async scrollBy(x: number, y: number): Promise<void> {
    Logger.info(`Scrolling page by offset X:${x}, Y:${y}`);
    await this.getPage().evaluate(
      ([xOffset, yOffset]) => {
        (globalThis as unknown as { scrollBy: (x: number, y: number) => void }).scrollBy(
          xOffset!,
          yOffset!
        );
      },
      [x, y] as [number, number]
    );
  }

  /**
   * Gets an item value from browser localStorage.
   * @param key - Key name in localStorage.
   * @returns Item value or null if key does not exist.
   */
  public async getLocalStorageItem(key: string): Promise<string | null> {
    Logger.info(`Getting localStorage item: ${key}`);
    return await this.getPage().evaluate((k) => {
      return (
        globalThis as unknown as { localStorage: { getItem: (k: string) => string | null } }
      ).localStorage.getItem(k);
    }, key);
  }

  /**
   * Sets an item key-value pair in browser localStorage.
   * @param key - Key name in localStorage.
   * @param value - Value to store.
   */
  public async setLocalStorageItem(key: string, value: string): Promise<void> {
    Logger.info(`Setting localStorage item: ${key}`);
    await this.getPage().evaluate(
      ([k, v]) => {
        (
          globalThis as unknown as { localStorage: { setItem: (k: string, v: string) => void } }
        ).localStorage.setItem(k!, v!);
      },
      [key, value] as [string, string]
    );
  }
}

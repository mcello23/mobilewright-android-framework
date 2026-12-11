import type { Locator, Role, Screen } from 'mobilewright';

export type SwipeDirection = Parameters<Screen['swipe']>[0];
export type SwipeOptions = Parameters<Screen['swipe']>[1];
export type ScrollOptions = Parameters<Locator['scrollIntoViewIfNeeded']>[0];

/**
 * Base class for Mobilewright Screen Objects.
 *
 * Encapsulates semantic locator lookup, scroll-into-view orchestration,
 * keyboard management, and screen readiness checks so E2E specs stay focused
 * on user intent rather than raw view hierarchy selectors.
 */
export abstract class BaseScreen {
  constructor(protected readonly screen: Screen) {}

  /** Anchor locator that uniquely identifies this screen when loaded. */
  abstract readonly rootLocator: Locator;

  /** Waits until this screen's anchor element becomes visible. */
  async waitUntilReady(timeout?: number): Promise<void> {
    await this.rootLocator.waitFor({
      state: 'visible',
      ...(timeout !== undefined ? { timeout } : {}),
    });
  }

  /** Checks whether this screen is currently visible without throwing. */
  async isDisplayed(timeout?: number): Promise<boolean> {
    return this.rootLocator.isVisible(timeout !== undefined ? { timeout } : undefined);
  }

  protected byRole(role: Role, opts?: { name?: string | RegExp }): Locator {
    return this.screen.getByRole(role, opts);
  }

  protected byTestId(testId: string): Locator {
    return this.screen.getByTestId(testId);
  }

  protected byText(text: string | RegExp, opts?: { exact?: boolean }): Locator {
    return this.screen.getByText(text, opts);
  }

  protected byLabel(label: string, opts?: { exact?: boolean }): Locator {
    return this.screen.getByLabel(label, opts);
  }

  protected byPlaceholder(placeholder: string, opts?: { exact?: boolean }): Locator {
    return this.screen.getByPlaceholder(placeholder, opts);
  }

  /**
   * Scrolls the current scrollable container until `locator` enters the viewport,
   * returning the same locator for concise chaining.
   */
  async scrollTo(locator: Locator, opts?: ScrollOptions): Promise<Locator> {
    await locator.scrollIntoViewIfNeeded(opts);
    return locator;
  }

  /** Dismisses the on-screen software keyboard if it is currently visible. */
  async dismissKeyboardIfVisible(): Promise<void> {
    if (await this.screen.keyboard.isVisible()) {
      await this.screen.keyboard.hide();
    }
  }

  /** Performs a directional swipe gesture on the screen. */
  async swipe(direction: SwipeDirection, opts?: SwipeOptions): Promise<void> {
    await this.screen.swipe(direction, opts);
  }

  /** Triggers system back navigation (Android Back / iOS back gesture). */
  async goBack(): Promise<void> {
    await this.screen.goBack();
  }

  /** Captures a PNG screenshot to `path` and returns the image buffer. */
  async captureScreenshot(path: string): Promise<Buffer> {
    return this.screen.screenshot({ path });
  }
}

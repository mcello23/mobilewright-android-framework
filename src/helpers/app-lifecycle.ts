import type { App, Device } from 'mobilewright';

export type AppLaunchOptions = Parameters<Device['launchApp']>[1];

export interface AppLifecycleOptions {
  /** Override the app bundle/package ID instead of reading `app.bundleId`. */
  bundleId?: string;
}

/**
 * Coordinates clean app resets, cold relaunches, and deep-link navigation
 * on top of Mobilewright's `app` and `device` fixtures.
 */
export class AppLifecycle {
  readonly bundleId: string;

  constructor(
    private readonly app: App,
    private readonly device: Device,
    options?: AppLifecycleOptions,
  ) {
    this.bundleId = options?.bundleId ?? app.bundleId;
  }

  /**
   * Clears local app storage/preferences and launches a clean session.
   * Supported on Android emulators/devices and iOS simulators.
   */
  async launchFresh(options?: AppLaunchOptions): Promise<void> {
    await this.app.clearData();
    await this.device.launchApp(this.bundleId, options);
  }

  /**
   * Terminates and relaunches the app WITHOUT clearing app storage —
   * ideal for testing local persistence (favorites, auth tokens, locale).
   */
  async relaunch(options?: AppLaunchOptions): Promise<void> {
    await this.device.terminateApp(this.bundleId);
    await this.device.launchApp(this.bundleId, options);
  }

  /** Stops the app process without relaunching it. */
  async terminate(): Promise<void> {
    await this.device.terminateApp(this.bundleId);
  }

  /** Opens an in-app deep link or universal link on the target device. */
  async openDeepLink(url: string): Promise<void> {
    await this.device.openUrl(url);
  }
}

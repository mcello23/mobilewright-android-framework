import { test as baseTest, expect } from '@mobilewright/test';
import { AppLifecycle } from '../helpers/app-lifecycle.js';
import {
  CatalogScreen,
  ItemDetailScreen,
  LoginScreen,
  SettingsScreen,
} from '../screens/index.js';

export interface MobileFrameworkFixtures {
  loginScreen: LoginScreen;
  catalogScreen: CatalogScreen;
  itemDetailScreen: ItemDetailScreen;
  settingsScreen: SettingsScreen;
  appLifecycle: AppLifecycle;
}

/**
 * Extended Mobilewright test runner pre-wired with Screen Objects
 * and clean app lifecycle helpers (`launchFresh`, `relaunch`, `openDeepLink`).
 */
export const test = baseTest.extend<MobileFrameworkFixtures>({
  loginScreen: async ({ screen }, use) => {
    await use(new LoginScreen(screen));
  },

  catalogScreen: async ({ screen }, use) => {
    await use(new CatalogScreen(screen));
  },

  itemDetailScreen: async ({ screen }, use) => {
    await use(new ItemDetailScreen(screen));
  },

  settingsScreen: async ({ screen }, use) => {
    await use(new SettingsScreen(screen));
  },

  appLifecycle: async ({ app, device }, use) => {
    await use(new AppLifecycle(app, device));
  },
});

export { expect };

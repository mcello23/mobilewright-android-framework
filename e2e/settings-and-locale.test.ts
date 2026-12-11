import { test, expect } from '../src/fixtures/mobile.fixture.js';
import { LOCALE_SETTINGS_HEADINGS } from '../src/screens/index.js';

test.describe('Settings & Locale Switching', () => {
  test('switches app locale and preferences, then persists across cold relaunch', async ({
    appLifecycle,
    loginScreen,
    catalogScreen,
    settingsScreen,
  }) => {
    await appLifecycle.launchFresh();
    await loginScreen.waitUntilReady();
    await loginScreen.continueAsGuest();
    await catalogScreen.waitUntilReady();

    await catalogScreen.openSettingsTab();
    await settingsScreen.waitUntilReady();
    await expect(settingsScreen.languageSectionHeading).toHaveText(
      LOCALE_SETTINGS_HEADINGS['en-US'],
    );

    // Update theme and notification switches
    await settingsScreen.setDarkMode(true);
    await settingsScreen.setNotifications(false);
    await expect(settingsScreen.darkModeSwitch).toBeChecked();
    await expect(settingsScreen.notificationsSwitch).not.toBeChecked();

    // Switch runtime language to Brazilian Portuguese
    await settingsScreen.selectLocale('pt-BR');
    await expect(settingsScreen.languageSectionHeading).toHaveText(
      LOCALE_SETTINGS_HEADINGS['pt-BR'],
    );

    // Cold relaunch without clearing storage and verify settings persisted
    await appLifecycle.relaunch();
    await catalogScreen.waitUntilReady();
    await catalogScreen.openSettingsTab();
    await settingsScreen.waitUntilReady();

    await expect(settingsScreen.languageSectionHeading).toHaveText(
      LOCALE_SETTINGS_HEADINGS['pt-BR'],
    );
    await expect(settingsScreen.darkModeSwitch).toBeChecked();
    await expect(settingsScreen.notificationsSwitch).not.toBeChecked();
  });

  test('honors BCP-47 device launch locale override on fresh start', async ({
    appLifecycle,
    loginScreen,
    catalogScreen,
    settingsScreen,
  }) => {
    await appLifecycle.launchFresh({ locales: ['es-ES'] });
    await loginScreen.waitUntilReady();
    await loginScreen.continueAsGuest();
    await catalogScreen.waitUntilReady();

    await catalogScreen.openSettingsTab();
    await settingsScreen.waitUntilReady();
    await expect(settingsScreen.languageSectionHeading).toHaveText(
      LOCALE_SETTINGS_HEADINGS['es-ES'],
    );
  });
});

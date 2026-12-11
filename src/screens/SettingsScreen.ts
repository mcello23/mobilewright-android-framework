import type { Locator } from 'mobilewright';
import { BaseScreen } from './BaseScreen.js';

export type AppLocale = 'en-US' | 'pt-BR' | 'es-ES';
export type ThemeMode = 'Light' | 'Dark' | 'System';

export const LOCALE_OPTION_LABELS: Record<AppLocale, string> = {
  'en-US': 'English (US)',
  'pt-BR': 'Português (Brasil)',
  'es-ES': 'Español',
};

export const LOCALE_SETTINGS_HEADINGS: Record<AppLocale, string> = {
  'en-US': 'App Language',
  'pt-BR': 'Idioma do Aplicativo',
  'es-ES': 'Idioma de la Aplicación',
};

/**
 * Screen Object for ShopKit preferences, theme controls, notifications,
 * and runtime locale switching.
 */
export class SettingsScreen extends BaseScreen {
  get rootLocator(): Locator {
    return this.byTestId('settings_screen');
  }

  get languageSectionHeading(): Locator {
    return this.byTestId('settings_language_heading');
  }

  get darkModeSwitch(): Locator {
    return this.byRole('switch', { name: /dark mode|modo escuro|modo oscuro/i });
  }

  get notificationsSwitch(): Locator {
    return this.byRole('switch', { name: /notifications|notificações|notificaciones/i });
  }

  get signOutButton(): Locator {
    return this.byRole('button', { name: /sign out|sair|cerrar sesión/i });
  }

  localeOption(locale: AppLocale): Locator {
    return this.byText(LOCALE_OPTION_LABELS[locale], { exact: true });
  }

  themeOption(mode: ThemeMode): Locator {
    return this.byText(mode, { exact: true });
  }

  async selectLocale(locale: AppLocale): Promise<void> {
    const option = await this.scrollTo(this.localeOption(locale));
    await option.tap();
  }

  async selectTheme(mode: ThemeMode): Promise<void> {
    await this.themeOption(mode).tap();
  }

  async setDarkMode(enabled: boolean): Promise<void> {
    await this.darkModeSwitch.setChecked(enabled);
  }

  async setNotifications(enabled: boolean): Promise<void> {
    await this.notificationsSwitch.setChecked(enabled);
  }

  async signOut(): Promise<void> {
    const button = await this.scrollTo(this.signOutButton);
    await button.tap();
  }
}

import type { Locator } from 'mobilewright';
import { BaseScreen } from './BaseScreen.js';

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

/**
 * Screen Object for the ShopKit authentication screen.
 *
 * Uses semantic accessibility locators and masks password input in test reports
 * via Mobilewright 1.1's `fill(secret, { mask: true })`.
 */
export class LoginScreen extends BaseScreen {
  get rootLocator(): Locator {
    return this.signInButton;
  }

  get heading(): Locator {
    return this.byRole('header', { name: /sign in/i });
  }

  get emailInput(): Locator {
    return this.byLabel('Email');
  }

  get passwordInput(): Locator {
    return this.byLabel('Password');
  }

  get rememberMeCheckbox(): Locator {
    return this.byRole('checkbox', { name: /remember me/i });
  }

  get signInButton(): Locator {
    return this.byRole('button', { name: 'Sign In' });
  }

  get continueAsGuestButton(): Locator {
    return this.byRole('button', { name: /continue as guest/i });
  }

  get errorBanner(): Locator {
    return this.byTestId('login_error_banner');
  }

  async signIn({ email, password, rememberMe }: LoginCredentials): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password, { mask: true });

    if (rememberMe !== undefined) {
      await this.rememberMeCheckbox.setChecked(rememberMe);
    }

    await this.dismissKeyboardIfVisible();
    await this.signInButton.tap();
  }

  async clearCredentials(): Promise<void> {
    await this.emailInput.clear();
    await this.passwordInput.clear();
  }

  async continueAsGuest(): Promise<void> {
    await this.continueAsGuestButton.tap();
  }
}

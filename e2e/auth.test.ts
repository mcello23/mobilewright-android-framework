import { test, expect } from '../src/fixtures/mobile.fixture.js';

const DEMO_EMAIL = process.env['TEST_USER_EMAIL'] ?? 'qa.demo@shopkit.example';
const DEMO_PASSWORD = process.env['TEST_USER_PASSWORD'] ?? 'DemoPass!2026';

test.describe('Authentication', () => {
  test('signs in with valid credentials and loads the product catalog', async ({
    appLifecycle,
    loginScreen,
    catalogScreen,
  }) => {
    await appLifecycle.launchFresh();
    await loginScreen.waitUntilReady();

    await loginScreen.signIn({
      email: DEMO_EMAIL,
      password: DEMO_PASSWORD,
      rememberMe: true,
    });

    await expect(catalogScreen.rootLocator).toBeVisible();
    await expect(catalogScreen.searchInput).toBeVisible();
  });

  test('shows an inline error banner for invalid credentials', async ({
    appLifecycle,
    loginScreen,
  }) => {
    await appLifecycle.launchFresh();
    await loginScreen.waitUntilReady();

    await loginScreen.signIn({
      email: 'invalid@shopkit.example',
      password: 'wrong-password',
    });

    await expect(loginScreen.errorBanner).toBeVisible();
    await expect(loginScreen.errorBanner).toContainText(/invalid email or password/i);
    await expect(loginScreen.signInButton).toBeEnabled();
  });

  test('allows browsing the catalog in guest mode', async ({
    appLifecycle,
    loginScreen,
    catalogScreen,
  }) => {
    await appLifecycle.launchFresh();
    await loginScreen.waitUntilReady();

    await loginScreen.continueAsGuest();

    await expect(catalogScreen.rootLocator).toBeVisible();
    await expect(catalogScreen.productCards.first()).toBeVisible();
  });
});

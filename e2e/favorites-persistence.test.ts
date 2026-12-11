import { test, expect } from '../src/fixtures/mobile.fixture.js';

const TARGET_PRODUCT = 'USB-C Travel Dock';

test.describe('Favorites Persistence', () => {
  test('scrolls to a catalog item, favorites it, and retains state across cold app relaunch', async ({
    appLifecycle,
    loginScreen,
    catalogScreen,
  }) => {
    await appLifecycle.launchFresh();
    await loginScreen.waitUntilReady();
    await loginScreen.continueAsGuest();
    await catalogScreen.waitUntilReady();

    // Scroll down through the catalog list until the target card enters the viewport
    const card = await catalogScreen.scrollToProduct(TARGET_PRODUCT, {
      direction: 'up',
      maxSwipes: 12,
    });
    await expect(card).toBeVisible();

    // Favorite directly from the catalog list
    await catalogScreen.toggleFavorite(TARGET_PRODUCT);

    // Navigate to Favorites tab and confirm the item is listed
    await catalogScreen.openFavoritesTab();
    await expect(catalogScreen.productCard(TARGET_PRODUCT)).toBeVisible();

    // Terminate and relaunch WITHOUT clearing app storage
    await appLifecycle.relaunch();
    await catalogScreen.waitUntilReady();

    await catalogScreen.openFavoritesTab();
    await expect(catalogScreen.productCard(TARGET_PRODUCT)).toBeVisible();
  });

  test('favorites an item from its detail screen and keeps it synced in Favorites', async ({
    appLifecycle,
    loginScreen,
    catalogScreen,
    itemDetailScreen,
  }) => {
    await appLifecycle.launchFresh();
    await loginScreen.waitUntilReady();
    await loginScreen.continueAsGuest();
    await catalogScreen.waitUntilReady();

    await catalogScreen.openProduct('Ergonomic Mouse');
    await itemDetailScreen.waitUntilReady();

    await itemDetailScreen.toggleFavorite();
    await itemDetailScreen.navigateBack();

    await catalogScreen.openFavoritesTab();
    await expect(catalogScreen.productCard('Ergonomic Mouse')).toBeVisible();
  });
});

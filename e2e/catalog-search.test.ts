import { test, expect } from '../src/fixtures/mobile.fixture.js';

test.describe('Catalog Search & Filtering', () => {
  test.beforeEach(async ({ appLifecycle, loginScreen, catalogScreen }) => {
    await appLifecycle.launchFresh();
    await loginScreen.waitUntilReady();
    await loginScreen.continueAsGuest();
    await catalogScreen.waitUntilReady();
  });

  test('filters catalog by search query and restores results when cleared', async ({
    catalogScreen,
  }) => {
    await catalogScreen.search('Mechanical Keyboard');

    await expect(catalogScreen.productCard('Mechanical Keyboard')).toBeVisible();
    await expect(catalogScreen.emptyStateText).toBeHidden();

    await catalogScreen.clearSearch();
    await expect(catalogScreen.searchInput).toHaveValue('');
    await expect(catalogScreen.productCards.first()).toBeVisible();
  });

  test('filters by category chip, opens item detail, and adds item to cart', async ({
    catalogScreen,
    itemDetailScreen,
  }) => {
    await catalogScreen.selectCategory('Audio');
    await catalogScreen.openProduct('Studio Headphones');

    await itemDetailScreen.waitUntilReady();
    await expect(itemDetailScreen.title).toHaveText('Studio Headphones');
    await expect(itemDetailScreen.price).toBeVisible();

    const specs = await itemDetailScreen.scrollToSpecifications();
    await expect(specs).toBeVisible();

    await itemDetailScreen.addToCart();
    await expect(itemDetailScreen.addedConfirmation).toBeVisible();

    await itemDetailScreen.navigateBack();
    await expect(catalogScreen.rootLocator).toBeVisible();
  });

  test('renders empty-state message when no products match the query', async ({
    catalogScreen,
  }) => {
    await catalogScreen.search('non-existent-sku-9999');

    await expect(catalogScreen.emptyStateText).toBeVisible();
    await expect(catalogScreen.productCards).toHaveCount(0);
  });
});

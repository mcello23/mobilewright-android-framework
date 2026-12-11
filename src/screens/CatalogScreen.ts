import type { Locator } from 'mobilewright';
import { BaseScreen, type ScrollOptions } from './BaseScreen.js';

/**
 * Screen Object for the ShopKit product catalog, search, filtering,
 * and primary bottom-bar navigation.
 */
export class CatalogScreen extends BaseScreen {
  get rootLocator(): Locator {
    return this.byTestId('catalog_list');
  }

  get searchInput(): Locator {
    return this.byTestId('catalog_search_input');
  }

  get productCards(): Locator {
    return this.byRole('listitem');
  }

  get emptyStateText(): Locator {
    return this.byText(/no items found/i);
  }

  get catalogTab(): Locator {
    return this.byRole('tab', { name: /catalog|catálogo/i });
  }

  get favoritesTab(): Locator {
    return this.byRole('tab', { name: /favorites|favoritos/i });
  }

  get settingsTab(): Locator {
    return this.byRole('tab', { name: /settings|configurações|ajustes/i });
  }

  categoryChip(category: string): Locator {
    return this.byRole('button', { name: category });
  }

  productCard(productName: string | RegExp): Locator {
    return this.productCards.filter({ hasText: productName }).first();
  }

  favoriteButtonFor(productName: string): Locator {
    return this.byLabel(`Favorite ${productName}`, { exact: false });
  }

  productTitle(productName: string | RegExp): Locator {
    return this.byText(productName);
  }

  async search(query: string): Promise<void> {
    await this.searchInput.fill(query);
    await this.dismissKeyboardIfVisible();
  }

  async clearSearch(): Promise<void> {
    await this.searchInput.clear();
  }

  async selectCategory(category: string): Promise<void> {
    const chip = await this.scrollTo(this.categoryChip(category));
    await chip.tap();
  }

  async scrollToProduct(productName: string | RegExp, opts?: ScrollOptions): Promise<Locator> {
    return this.scrollTo(this.productCard(productName), opts);
  }

  async openProduct(productName: string | RegExp, opts?: ScrollOptions): Promise<void> {
    const card = await this.scrollToProduct(productName, opts);
    await card.tap();
  }

  async toggleFavorite(productName: string, opts?: ScrollOptions): Promise<void> {
    const button = await this.scrollTo(this.favoriteButtonFor(productName), opts);
    await button.tap();
  }

  async openCatalogTab(): Promise<void> {
    await this.catalogTab.tap();
  }

  async openFavoritesTab(): Promise<void> {
    await this.favoritesTab.tap();
  }

  async openSettingsTab(): Promise<void> {
    await this.settingsTab.tap();
  }
}

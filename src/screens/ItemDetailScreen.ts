import type { Locator } from 'mobilewright';
import { BaseScreen } from './BaseScreen.js';

/**
 * Screen Object for a single ShopKit product detail page.
 */
export class ItemDetailScreen extends BaseScreen {
  get rootLocator(): Locator {
    return this.byTestId('item_detail_screen');
  }

  get title(): Locator {
    return this.byTestId('item_detail_title');
  }

  get price(): Locator {
    return this.byTestId('item_detail_price');
  }

  get favoriteToggle(): Locator {
    return this.byTestId('item_detail_favorite_button');
  }

  get addToCartButton(): Locator {
    return this.byRole('button', { name: /add to cart/i });
  }

  get addedConfirmation(): Locator {
    return this.byText(/added to cart/i);
  }

  get specificationsHeading(): Locator {
    return this.byText('Specifications', { exact: true });
  }

  get reviewsHeading(): Locator {
    return this.byText('Customer Reviews', { exact: true });
  }

  get backButton(): Locator {
    return this.byLabel('Navigate back');
  }

  async toggleFavorite(): Promise<void> {
    await this.favoriteToggle.tap();
  }

  async addToCart(): Promise<void> {
    const button = await this.scrollTo(this.addToCartButton);
    await button.tap();
  }

  async scrollToSpecifications(): Promise<Locator> {
    return this.scrollTo(this.specificationsHeading);
  }

  async scrollToReviews(): Promise<Locator> {
    return this.scrollTo(this.reviewsHeading);
  }

  async navigateBack(): Promise<void> {
    await this.backButton.tap();
  }
}

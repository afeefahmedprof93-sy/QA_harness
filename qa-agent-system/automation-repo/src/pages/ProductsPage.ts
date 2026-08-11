import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProductsPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  get allProductsHeading(): Locator {
    return this.page.locator('h2.title', { hasText: 'All Products' });
  }

  get productsList(): Locator {
    return this.page.locator('.features_items .product-image-wrapper');
  }

  get productInfoNames(): Locator {
    return this.page.locator('.features_items .productinfo p');
  }

  get searchInput(): Locator {
    return this.page.locator('#search_product');
  }

  get searchButton(): Locator {
    return this.page.locator('#submit_search');
  }

  get searchedProductsHeading(): Locator {
    return this.page.locator('h2.title', { hasText: 'Searched Products' });
  }

  get firstViewProductLink(): Locator {
    return this.page.locator('a[href^="/product_details/"]').first();
  }

  get productInformation(): Locator {
    return this.page.locator('.product-information');
  }

  get quantityInput(): Locator {
    return this.page.locator('#quantity');
  }

  get detailAddToCartButton(): Locator {
    return this.page.locator('button.cart');
  }

  get modalViewCartLink(): Locator {
    return this.page.locator('#cartModal:visible u', { hasText: 'View Cart' });
  }

  get modalContinueShoppingButton(): Locator {
    return this.page.locator('#cartModal:visible .modal-footer button', {
      hasText: 'Continue Shopping',
    });
  }

  get visibleCartModal(): Locator {
    return this.page.locator('#cartModal:visible .modal-content');
  }

  get recommendedItemsSection(): Locator {
    return this.page.locator('.recommended_items');
  }

  get recommendedAddToCartButtons(): Locator {
    return this.page.locator('.recommended_items a.add-to-cart');
  }

  async open(): Promise<void> {
    await this.goto('/products');
    await expect(this.allProductsHeading).toBeVisible();
  }

  getCategoryLink(category: string): Locator {
    return this.page.locator(`.left-sidebar .panel-title a[href="#${category}"]`);
  }

  getSubCategoryLink(subCategory: string): Locator {
    return this.page.locator('.panel-body a', { hasText: subCategory });
  }

  getBrandLink(brandName: string): Locator {
    return this.page.locator('.brands_products .brands-name a', { hasText: brandName });
  }

  async filterByCategory(category: string, subCategory: string): Promise<void> {
    await this.safeClick(this.getCategoryLink(category));
    await this.safeClick(this.page.locator(`#${category} a`, { hasText: subCategory }));
    await expect(this.page).toHaveURL(/category_products/);
    await expect(this.page.locator('h2.title')).toContainText(subCategory, { ignoreCase: true });
  }

  async filterByBrand(brandName: string): Promise<void> {
    await this.safeClick(this.getBrandLink(brandName));
    await expect(this.page).toHaveURL(/brand_products/);
    await expect(this.page.locator('h2.title')).toContainText(brandName, { ignoreCase: true });
  }

  async searchProduct(term: string): Promise<void> {
    await this.searchInput.fill(term);
    await this.searchButton.click();
    await expect(this.searchedProductsHeading).toBeVisible();
    await expect(this.productsList.first()).toBeVisible();
  }

  async submitSearch(term: string): Promise<void> {
    await this.searchInput.fill(term);
    await this.searchButton.click();
    await expect(this.searchedProductsHeading).toBeVisible();
  }

  async getVisibleProductNames(): Promise<string[]> {
    return this.productInfoNames.allInnerTexts();
  }

  async getFirstProductName(): Promise<string> {
    return (await this.productInfoNames.first().innerText()).trim();
  }

  async assertProductCardsHaveCoreContent(): Promise<void> {
    await expect(this.productsList.first()).toBeVisible();
    const productCount = await this.productsList.count();

    for (let index = 0; index < productCount; index += 1) {
      const product = this.productsList.nth(index);
      await expect(product.locator('img').first()).toBeVisible();
      await expect(product.locator('.productinfo h2').first()).toContainText(/Rs\./);
      await expect(product.locator('.productinfo p').first()).not.toHaveText('');
      await expect(product.locator('a.add-to-cart').first()).toBeVisible();
    }

    await expect(this.firstViewProductLink).toBeVisible();
  }

  async assertSearchResultsRelevant(term: string): Promise<void> {
    await expect(this.productsList.first()).toBeVisible();
    const names = (await this.getVisibleProductNames()).map((name) => name.toLowerCase());
    const normalizedTerm = term.toLowerCase();
    expect(names.every((name) => name.includes(normalizedTerm))).toBeTruthy();
  }

  async assertNoVisibleSearchResults(): Promise<void> {
    await expect(this.productsList).toHaveCount(0);
  }

  async addVisibleProductToCart(index = 0): Promise<void> {
    const addButton = this.page.locator('.features_items .productinfo a.add-to-cart').nth(index);
    await this.safeClick(addButton);
    await expect(this.visibleCartModal).toBeVisible();
  }

  async viewCartFromModal(): Promise<void> {
    await this.safeClick(this.modalViewCartLink);
  }

  async continueShoppingFromModal(): Promise<void> {
    await this.safeClick(this.modalContinueShoppingButton);
  }

  async viewFirstProduct(): Promise<void> {
    await this.safeClick(this.firstViewProductLink);
    await expect(this.page).toHaveURL(/product_details/);
    await expect(this.productInformation).toBeVisible();
  }

  async assertProductDetailCoreContent(): Promise<void> {
    await expect(this.productInformation.locator('h2')).toBeVisible();
    await expect(this.productInformation).toContainText('Category');
    await expect(this.productInformation).toContainText(/Rs\./);
    await expect(this.productInformation).toContainText('Availability');
    await expect(this.productInformation).toContainText('Condition');
    await expect(this.productInformation).toContainText('Brand');
  }

  async addDetailProductWithQuantity(quantity: number): Promise<void> {
    await this.quantityInput.fill(String(quantity));
    await this.safeClick(this.detailAddToCartButton);
    await expect(this.visibleCartModal).toBeVisible();
  }

  async addRecommendedProduct(index = 0): Promise<void> {
    await this.recommendedItemsSection.scrollIntoViewIfNeeded();
    await this.safeClick(this.recommendedAddToCartButtons.nth(index));
    await expect(this.visibleCartModal).toBeVisible();
  }
}

import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class CartPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  get cartTable(): Locator {
    return this.page.locator('#cart_info_table');
  }

  get cartRows(): Locator {
    return this.page.locator('#cart_info_table tbody tr');
  }

  get proceedToCheckoutButton(): Locator {
    return this.page.locator('.btn.btn-default.check_out');
  }

  get emptyCartMessage(): Locator {
    return this.page.locator('#empty_cart, .cart_info').or(this.page.locator('text=Cart is empty'));
  }

  get loginRegisterPrompt(): Locator {
    return this.page.locator('.modal-content');
  }

  get loginRegisterLink(): Locator {
    return this.page.locator('.modal-content a[href="/login"]', { hasText: 'Register / Login' });
  }

  async open(): Promise<void> {
    await this.goto('/view_cart');
  }

  async assertCartHasItems(expectedMinimum = 1): Promise<void> {
    await expect(this.cartTable).toBeVisible();
    await expect(this.cartRows).toHaveCount(expectedMinimum, { timeout: 10000 });
  }

  async assertCartHasAtLeast(expectedMinimum = 1): Promise<void> {
    await expect.poll(async () => this.cartRows.count()).toBeGreaterThanOrEqual(expectedMinimum);
  }

  async proceedToCheckout(): Promise<void> {
    await this.safeClick(this.proceedToCheckoutButton);
  }

  async assertCheckoutUnavailableForEmptyCart(): Promise<void> {
    await expect(this.proceedToCheckoutButton).toHaveCount(0);
    await expect(this.page.locator('text=Cart is empty')).toBeVisible();
  }

  async assertEmptyCartVisible(): Promise<void> {
    await expect(this.cartRows).toHaveCount(0);
    await expect(this.page.locator('text=Cart is empty')).toBeVisible();
  }

  async assertGuestLoginPromptVisible(): Promise<void> {
    await expect(this.loginRegisterPrompt).toContainText('Register / Login');
    await expect(this.loginRegisterLink).toBeVisible();
  }

  async getCartSnapshot(): Promise<
    Array<{ name: string; price: string; quantity: string; total: string }>
  > {
    const rows = await this.cartRows.all();
    const snapshot = [];

    for (const row of rows) {
      snapshot.push({
        name: (await row.locator('.cart_description h4 a').innerText()).trim(),
        price: (await row.locator('.cart_price').innerText()).trim(),
        quantity: (await row.locator('.cart_quantity button').innerText()).trim(),
        total: (await row.locator('.cart_total_price').innerText()).trim(),
      });
    }

    return snapshot;
  }

  async assertCartContainsProduct(productName: string, quantity?: string): Promise<void> {
    const row = this.page.locator('#cart_info_table tbody tr', {
      has: this.page.locator('.cart_description h4 a', { hasText: productName }),
    });
    await expect(row).toBeVisible();
    await expect(row.locator('.cart_price')).toContainText('Rs.');
    await expect(row.locator('.cart_total_price')).toContainText('Rs.');
    if (quantity) {
      await expect(row.locator('.cart_quantity button')).toHaveText(quantity);
    }
  }

  async removeFirstProduct(): Promise<string> {
    const firstRow = this.cartRows.first();
    const removedName = (await firstRow.locator('.cart_description h4 a').innerText()).trim();
    await firstRow.locator('a.cart_quantity_delete').click();
    await expect(this.page.locator('.cart_description h4 a', { hasText: removedName })).toHaveCount(
      0,
    );
    return removedName;
  }

  async expectQuantityForFirstProduct(quantity: string): Promise<void> {
    await expect(this.cartRows.first().locator('.cart_quantity button')).toHaveText(quantity);
  }

  async assertFirstLineTotalMatchesQuantity(quantity: number): Promise<void> {
    const [row] = await this.getCartSnapshot();
    const price = this.parseCurrency(row.price);
    const total = this.parseCurrency(row.total);
    expect(total).toBe(price * quantity);
  }

  async assertLineTotalsMatchQuantities(limit?: number): Promise<void> {
    const snapshot = await this.getCartSnapshot();
    const rowsToCheck = limit ? snapshot.slice(0, limit) : snapshot;

    for (const row of rowsToCheck) {
      const price = this.parseCurrency(row.price);
      const quantity = Number(row.quantity);
      const total = this.parseCurrency(row.total);
      expect(total).toBe(price * quantity);
    }
  }

  async assertFirstRowRemoveControlVisible(): Promise<void> {
    await expect(this.cartRows.first().locator('a.cart_quantity_delete')).toBeVisible();
  }

  private parseCurrency(text: string): number {
    return Number(text.replace(/[^\d]/g, ''));
  }
}

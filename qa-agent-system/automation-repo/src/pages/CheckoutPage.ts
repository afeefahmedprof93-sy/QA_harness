import { expect, type Locator, type Page } from '@playwright/test';
import type { PaymentData, UserData } from '../data/testData';
import { BasePage } from './BasePage';

export class CheckoutPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  get deliveryAddressSection(): Locator {
    return this.page.locator('#address_delivery');
  }

  get billingAddressSection(): Locator {
    return this.page.locator('#address_invoice');
  }

  get orderRows(): Locator {
    return this.page.locator('#cart_info tbody tr, #cart_info_table tbody tr').filter({
      has: this.page.locator('.cart_description h4 a'),
    });
  }

  get orderCommentTextarea(): Locator {
    return this.page.locator('textarea[name="message"]');
  }

  get placeOrderButton(): Locator {
    return this.page.locator('a.btn.btn-default.check_out', { hasText: 'Place Order' });
  }

  get nameOnCardInput(): Locator {
    return this.page.locator('[data-qa="name-on-card"]');
  }

  get cardNumberInput(): Locator {
    return this.page.locator('[data-qa="card-number"]');
  }

  get cvcInput(): Locator {
    return this.page.locator('[data-qa="cvc"]');
  }

  get expiryMonthInput(): Locator {
    return this.page.locator('[data-qa="expiry-month"]');
  }

  get expiryYearInput(): Locator {
    return this.page.locator('[data-qa="expiry-year"]');
  }

  get payAndConfirmButton(): Locator {
    return this.page.locator('[data-qa="pay-button"]');
  }

  get orderPlacedHeading(): Locator {
    return this.page.locator('h2[data-qa="order-placed"]');
  }

  get orderSuccessMessage(): Locator {
    return this.page.locator('p', { hasText: 'Congratulations! Your order has been confirmed!' });
  }

  get downloadInvoiceButton(): Locator {
    return this.page.locator('a.btn', { hasText: 'Download Invoice' });
  }

  async assertCheckoutPageVisible(): Promise<void> {
    await expect(this.page).toHaveURL(/checkout/);
    await expect(this.deliveryAddressSection).toBeVisible();
    await expect(this.billingAddressSection).toBeVisible();
    await expect(this.orderRows.first()).toBeVisible();
  }

  async assertAddressMatches(user: UserData): Promise<void> {
    for (const section of [this.deliveryAddressSection, this.billingAddressSection]) {
      await expect(section).toContainText(user.firstName);
      await expect(section).toContainText(user.lastName);
      await expect(section).toContainText(user.address1);
      await expect(section).toContainText(user.address2);
      await expect(section).toContainText(user.city);
      await expect(section).toContainText(user.state);
      await expect(section).toContainText(user.zipcode);
      await expect(section).toContainText(user.mobileNumber);
    }
  }

  async assertOrderReviewMatches(
    snapshot: Array<{ name: string; price: string; quantity: string; total: string }>,
  ): Promise<void> {
    await expect(this.orderRows).toHaveCount(snapshot.length);

    for (const item of snapshot) {
      const row = this.page.locator('#cart_info_table tbody tr, #cart_info tbody tr', {
        has: this.page.locator('.cart_description h4 a', { hasText: item.name }),
      });
      await expect(row.locator('.cart_price')).toHaveText(item.price);
      await expect(row.locator('.cart_quantity button')).toHaveText(item.quantity);
      await expect(row.locator('.cart_total_price')).toHaveText(item.total);
    }
  }

  async addComment(comment: string): Promise<void> {
    await this.orderCommentTextarea.fill(comment);
  }

  async placeOrder(): Promise<void> {
    await this.safeClick(this.placeOrderButton);
    await expect(this.payAndConfirmButton).toBeVisible();
  }

  async fillPaymentDetails(payment: PaymentData): Promise<void> {
    await this.nameOnCardInput.fill(payment.nameOnCard);
    await this.cardNumberInput.fill(payment.cardNumber);
    await this.cvcInput.fill(payment.cvc);
    await this.expiryMonthInput.fill(payment.expiryMonth);
    await this.expiryYearInput.fill(payment.expiryYear);
  }

  async confirmPayment(): Promise<void> {
    await this.safeClick(this.payAndConfirmButton);
  }

  async assertOrderPlaced(): Promise<void> {
    await expect(this.orderPlacedHeading).toContainText('Order Placed!', { ignoreCase: true });
    await expect(this.orderSuccessMessage).toBeVisible();
  }

  async downloadInvoice(): Promise<void> {
    const [download] = await Promise.all([
      this.page.waitForEvent('download'),
      this.downloadInvoiceButton.click(),
    ]);

    expect(download.suggestedFilename()).toBeTruthy();
  }
}

import { expect, type Locator, type Page } from '@playwright/test';

export abstract class BasePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async goto(path = '/'): Promise<void> {
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
    await this.dismissAdIfPresent();
  }

  async dismissAdIfPresent(): Promise<void> {
    await this.page
      .evaluate(() => {
        const selectors = [
          'div[id^="google_ads"]',
          'ins.adsbygoogle',
          'iframe[id^="aswift"]',
          'iframe[id^="google_ads"]',
        ];

        for (const selector of selectors) {
          document.querySelectorAll(selector).forEach((element) => element.remove());
        }
      })
      .catch(() => undefined);

    const closeButtons = this.page.locator(
      '[aria-label="Close ad"], [title="Close ad"], [id*="dismiss-button"], [class*="ad-close"]',
    );

    for (
      let index = 0;
      index < Math.min(await closeButtons.count().catch(() => 0), 3);
      index += 1
    ) {
      const button = closeButtons.nth(index);
      if (await button.isVisible({ timeout: 500 }).catch(() => false)) {
        await button.click({ timeout: 1000 }).catch(() => undefined);
      }
    }
  }

  async safeClick(locator: Locator): Promise<void> {
    await this.dismissAdIfPresent();
    await locator.waitFor({ state: 'visible' });
    await locator.scrollIntoViewIfNeeded();
    await locator.click();
  }

  get navHome(): Locator {
    return this.page.locator('a[href="/"]').first();
  }

  get navProducts(): Locator {
    return this.page.locator('a[href="/products"]');
  }

  get navCart(): Locator {
    return this.page.locator('a[href="/view_cart"]').first();
  }

  get navSignupLogin(): Locator {
    return this.page.locator('a[href="/login"]');
  }

  get navLogout(): Locator {
    return this.page.locator('a[href="/logout"]');
  }

  get navDeleteAccount(): Locator {
    return this.page.locator('a[href="/delete_account"]');
  }

  get navLoggedInAs(): Locator {
    return this.page.locator('li a b');
  }

  async assertLoggedIn(username: string): Promise<void> {
    await expect(this.navLoggedInAs).toContainText(username);
  }
}

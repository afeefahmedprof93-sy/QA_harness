import { expect, test } from '../../src/utils/fixtures';

const PRODUCT_API_PATH = '/api/productsList';

test.describe('REQ-PRODUCTS-001 - Products page', () => {
  test('TC-PRODUCTS-001 TC-PRODUCTS-002 - Products page opens and product cards expose core content', async ({
    productsPage,
  }) => {
    await productsPage.open();
    await expect(productsPage.page).toHaveURL(/\/products/);
    await expect(productsPage.allProductsHeading).toBeVisible();
    await productsPage.assertProductCardsHaveCoreContent();
  });

  test('TC-PRODUCTS-003 - product detail page exposes key product attributes', async ({
    productsPage,
  }) => {
    await productsPage.open();
    await productsPage.viewFirstProduct();
    await productsPage.assertProductDetailCoreContent();
  });

  test('TC-PRODUCTS-004 - valid search returns relevant products', async ({ productsPage }) => {
    await productsPage.open();
    await productsPage.submitSearch('dress');
    await productsPage.assertSearchResultsRelevant('dress');
  });

  test('TC-PRODUCTS-005 - no-match search shows no unrelated product cards', async ({
    productsPage,
  }) => {
    await productsPage.open();
    await productsPage.submitSearch('zzz-not-a-product-999');
    await productsPage.assertNoVisibleSearchResults();
  });

  test('TC-PRODUCTS-006 - empty search remains stable', async ({ productsPage }) => {
    await productsPage.open();
    await productsPage.searchInput.fill('');
    await productsPage.searchButton.click();
    await expect(productsPage.page).toHaveURL(/\/products/);
    await expect(productsPage.allProductsHeading).toBeVisible();
    await expect(productsPage.searchedProductsHeading).toHaveCount(0);
    await expect(productsPage.productsList.first()).toBeVisible();
  });

  test('TC-PRODUCTS-007 TC-PRODUCTS-008 TC-PRODUCTS-009 TC-PRODUCTS-010 - category filters and switching update results', async ({
    productsPage,
  }) => {
    await productsPage.open();
    await productsPage.filterByCategory('Women', 'Dress');
    await expect(productsPage.page.locator('h2.title')).toContainText(
      /Women.*Dress|Dress.*Products/i,
    );
    await expect(productsPage.productsList.first()).toBeVisible();

    await productsPage.open();
    await productsPage.filterByCategory('Men', 'Tshirts');
    await expect(productsPage.page.locator('h2.title')).toContainText(
      /Men.*Tshirts|Tshirts.*Products/i,
    );
    await expect(productsPage.productsList.first()).toBeVisible();

    await productsPage.open();
    await productsPage.filterByCategory('Kids', 'Dress');
    await expect(productsPage.page.locator('h2.title')).toContainText(
      /Kids.*Dress|Dress.*Products/i,
    );
    await expect(productsPage.productsList.first()).toBeVisible();
  });

  test('TC-PRODUCTS-011 TC-PRODUCTS-012 - brand filters and switching update results', async ({
    productsPage,
  }) => {
    await productsPage.open();
    await productsPage.filterByBrand('Polo');
    await expect(productsPage.page.locator('h2.title')).toContainText(/Polo/i);
    await expect(productsPage.productsList.first()).toBeVisible();

    await productsPage.filterByBrand('H&M');
    await expect(productsPage.page.locator('h2.title')).toContainText(/H&M/i);
    await expect(productsPage.productsList.first()).toBeVisible();
  });

  test('TC-PRODUCTS-013 - add-to-cart modal supports Continue Shopping', async ({
    productsPage,
  }) => {
    await productsPage.open();
    await productsPage.addVisibleProductToCart(0);
    await productsPage.continueShoppingFromModal();
    await expect(productsPage.allProductsHeading).toBeVisible();
    await expect(productsPage.productsList.first()).toBeVisible();
  });

  test('TC-PRODUCTS-014 - add product from Products page and view cart', async ({
    productsPage,
    cartPage,
  }) => {
    await productsPage.open();
    const productName = await productsPage.getFirstProductName();
    await productsPage.addVisibleProductToCart(0);
    await productsPage.viewCartFromModal();
    await cartPage.assertCartContainsProduct(productName, '1');
  });

  test('TC-PRODUCTS-015 - add product from detail page with quantity', async ({
    productsPage,
    cartPage,
  }) => {
    await productsPage.open();
    const productName = await productsPage.getFirstProductName();
    await productsPage.viewFirstProduct();
    await productsPage.addDetailProductWithQuantity(2);
    await productsPage.viewCartFromModal();
    await cartPage.assertCartContainsProduct(productName, '2');
  });

  test('TC-PRODUCTS-016 - Products page and search are usable on mobile viewport', async ({
    productsPage,
  }) => {
    await productsPage.page.setViewportSize({ width: 393, height: 852 });
    await productsPage.open();
    await productsPage.assertProductCardsHaveCoreContent();
    await productsPage.submitSearch('top');
    await expect(productsPage.productsList.first()).toBeVisible();
    await productsPage.viewFirstProduct();
    await productsPage.assertProductDetailCoreContent();
  });

  test('TC-PRODUCTS-017 - overlay cleanup does not block product actions', async ({
    productsPage,
  }) => {
    await productsPage.open();
    await productsPage.dismissAdIfPresent();
    await productsPage.submitSearch('dress');
    await productsPage.dismissAdIfPresent();
    await productsPage.addVisibleProductToCart(0);
    await expect(productsPage.visibleCartModal).toBeVisible();
  });

  test('TC-PRODUCTS-018 - Products API baseline is consistent with UI availability', async ({
    request,
    productsPage,
  }) => {
    const response = await request.get(PRODUCT_API_PATH);
    expect(response.status()).toBe(200);
    const body = await response.text();
    const payload = JSON.parse(body);
    expect(payload.responseCode).toBe(200);
    expect(payload.products.length).toBeGreaterThan(0);

    await productsPage.open();
    const visibleNames = await productsPage.getVisibleProductNames();
    expect(visibleNames.length).toBeGreaterThan(0);
    expect(payload.products.map((product: { name: string }) => product.name)).toContain(
      visibleNames[0],
    );
  });
});

import { makeUser } from '../../src/data/testData';
import type { ProductsPage } from '../../src/pages';
import { expect, test } from '../../src/utils/fixtures';

async function addFirstProductAndViewCart(productsPage: ProductsPage): Promise<string> {
  await productsPage.open();
  const productName = await productsPage.getFirstProductName();
  await productsPage.addVisibleProductToCart(0);
  await productsPage.viewCartFromModal();
  return productName;
}

test.describe('REQ-CART-001 - Cart module', () => {
  test.afterEach(async ({ authPage }) => {
    await authPage.deleteCurrentAccountIfPresent();
  });

  test('TC-CART-001 - add a single product from Products listing to cart', async ({
    productsPage,
    cartPage,
  }) => {
    const productName = await addFirstProductAndViewCart(productsPage);

    await cartPage.assertCartHasItems(1);
    await cartPage.assertCartContainsProduct(productName, '1');
    await cartPage.assertFirstLineTotalMatchesQuantity(1);
  });

  test('TC-CART-002 - continue shopping after adding product keeps user in shopping flow', async ({
    productsPage,
    cartPage,
  }) => {
    await productsPage.open();
    const productName = await productsPage.getFirstProductName();

    await productsPage.addVisibleProductToCart(0);
    await productsPage.continueShoppingFromModal();

    await expect(productsPage.allProductsHeading).toBeVisible();
    await cartPage.open();
    await cartPage.assertCartContainsProduct(productName, '1');
  });

  test('TC-CART-003 - add multiple different products and verify line totals', async ({
    productsPage,
    cartPage,
  }) => {
    await productsPage.open();
    await productsPage.addVisibleProductToCart(0);
    await productsPage.continueShoppingFromModal();
    await productsPage.addVisibleProductToCart(1);
    await productsPage.viewCartFromModal();

    await cartPage.assertCartHasAtLeast(2);
    const snapshot = await cartPage.getCartSnapshot();
    expect(snapshot.length).toBeGreaterThanOrEqual(2);
    for (const row of snapshot.slice(0, 2)) {
      expect(row.quantity).toBe('1');
    }
    await cartPage.assertLineTotalsMatchQuantities(2);
  });

  test('TC-CART-004 - add product from product detail page with quantity greater than one', async ({
    productsPage,
    cartPage,
  }) => {
    await productsPage.open();
    await productsPage.viewFirstProduct();
    await productsPage.addDetailProductWithQuantity(4);
    await productsPage.viewCartFromModal();

    await cartPage.expectQuantityForFirstProduct('4');
    await cartPage.assertFirstLineTotalMatchesQuantity(4);
  });

  test('TC-CART-005 - cart item quantity increases when the same product is added again', async ({
    productsPage,
    cartPage,
  }) => {
    await productsPage.open();
    const productName = await productsPage.getFirstProductName();

    await productsPage.addVisibleProductToCart(0);
    await productsPage.continueShoppingFromModal();
    await productsPage.addVisibleProductToCart(0);
    await productsPage.viewCartFromModal();

    await cartPage.assertCartContainsProduct(productName, '2');
    await cartPage.assertFirstLineTotalMatchesQuantity(2);
  });

  test('TC-CART-006 - remove one item from a multi-product cart', async ({
    productsPage,
    cartPage,
  }) => {
    await productsPage.open();
    await productsPage.addVisibleProductToCart(0);
    await productsPage.continueShoppingFromModal();
    await productsPage.addVisibleProductToCart(1);
    await productsPage.viewCartFromModal();

    await cartPage.assertCartHasAtLeast(2);
    await cartPage.removeFirstProduct();
    await cartPage.assertCartHasItems(1);
  });

  test('TC-CART-007 - remove the only item and verify empty cart state', async ({
    productsPage,
    cartPage,
  }) => {
    await addFirstProductAndViewCart(productsPage);
    await cartPage.assertCartHasItems(1);
    await cartPage.removeFirstProduct();
    await cartPage.assertEmptyCartVisible();
  });

  test('TC-CART-008 - open cart directly when no products have been added', async ({
    cartPage,
  }) => {
    await cartPage.open();
    await cartPage.assertEmptyCartVisible();
  });

  test('TC-CART-009 - cart contents persist across page navigation in same session', async ({
    productsPage,
    cartPage,
  }) => {
    const productName = await addFirstProductAndViewCart(productsPage);

    await productsPage.navHome.click();
    await productsPage.navProducts.click();
    await cartPage.open();

    await cartPage.assertCartContainsProduct(productName, '1');
  });

  test('TC-CART-010 - proceed to checkout as guest prompts login or registration without losing cart', async ({
    productsPage,
    cartPage,
  }) => {
    const productName = await addFirstProductAndViewCart(productsPage);

    await cartPage.proceedToCheckout();
    await cartPage.assertGuestLoginPromptVisible();
    await cartPage.open();

    await cartPage.assertCartContainsProduct(productName, '1');
  });

  test('TC-CART-011 - cart contents remain after login from checkout prompt', async ({
    productsPage,
    cartPage,
    authPage,
  }) => {
    const user = makeUser();
    const productName = await addFirstProductAndViewCart(productsPage);

    await cartPage.proceedToCheckout();
    await cartPage.assertGuestLoginPromptVisible();
    await cartPage.loginRegisterLink.click();
    await authPage.startSignup(user.name, user.email);
    await authPage.fillAccountDetails(user);
    await authPage.createAccount();
    await authPage.assertAccountCreated();
    await cartPage.open();

    await cartPage.assertCartContainsProduct(productName, '1');
  });

  test('TC-CART-012 - cart layout and controls are usable on mobile viewport', async ({
    page,
    productsPage,
    cartPage,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await addFirstProductAndViewCart(productsPage);

    await expect(cartPage.cartTable).toBeVisible();
    await cartPage.assertFirstRowRemoveControlVisible();
    await expect(cartPage.proceedToCheckoutButton).toBeVisible();
  });
});

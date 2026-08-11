import type { Locator } from '@playwright/test';
import { DEFAULT_PAYMENT, PRODUCT_SEARCH, makeUser } from '../../src/data/testData';
import type { AuthPage, CartPage, CheckoutPage, ProductsPage } from '../../src/pages';
import { expect, test } from '../../src/utils/fixtures';

async function expectRequiredField(locator: Locator, submitButton: Locator): Promise<void> {
  await submitButton.click();
  await expect(locator).toBeFocused();
  await expect
    .poll(async () =>
      locator.evaluate((element) => (element as HTMLInputElement).validity.valueMissing),
    )
    .toBe(true);
}

async function registerAndGoToCheckout(
  authPage: AuthPage,
  productsPage: ProductsPage,
  cartPage: CartPage,
  checkoutPage: CheckoutPage,
  productSetup?: () => Promise<void>,
) {
  const user = makeUser();

  await authPage.registerNewUser(user);

  if (productSetup) {
    await productSetup();
  } else {
    await productsPage.open();
    await productsPage.addVisibleProductToCart(0);
    await productsPage.viewCartFromModal();
  }

  await cartPage.assertCartHasAtLeast(1);
  const snapshot = await cartPage.getCartSnapshot();
  await cartPage.proceedToCheckout();
  await checkoutPage.assertCheckoutPageVisible();

  return { user, snapshot };
}

async function completeOrder(checkoutPage: CheckoutPage, note: string): Promise<void> {
  await checkoutPage.addComment(note);
  await checkoutPage.placeOrder();
  await checkoutPage.fillPaymentDetails(DEFAULT_PAYMENT);
  await checkoutPage.confirmPayment();
  await checkoutPage.assertOrderPlaced();
}

test.describe('REQ-CHECKOUT-001 - Checkout flow for product types', () => {
  test.afterEach(async ({ authPage }) => {
    await authPage.deleteCurrentAccountIfPresent();
  });

  test('TC-CHECKOUT-001 TC-CHECKOUT-002 TC-CHECKOUT-003 TC-CHECKOUT-004 - checkout mixed Women, Men, and Kids category products', async ({
    authPage,
    productsPage,
    cartPage,
    checkoutPage,
  }) => {
    const { user, snapshot } = await registerAndGoToCheckout(
      authPage,
      productsPage,
      cartPage,
      checkoutPage,
      async () => {
        await productsPage.open();

        await productsPage.filterByCategory('Women', 'Dress');
        await productsPage.addVisibleProductToCart(0);
        await productsPage.continueShoppingFromModal();

        await productsPage.open();
        await productsPage.filterByCategory('Men', 'Tshirts');
        await productsPage.addVisibleProductToCart(0);
        await productsPage.continueShoppingFromModal();

        await productsPage.open();
        await productsPage.filterByCategory('Kids', 'Dress');
        await productsPage.addVisibleProductToCart(0);
        await productsPage.viewCartFromModal();
      },
    );

    await expect(snapshot).toHaveLength(3);
    await checkoutPage.assertAddressMatches(user);
    await checkoutPage.assertOrderReviewMatches(snapshot);
    await completeOrder(checkoutPage, 'REQ-CHECKOUT-001 mixed category checkout.');
  });

  test('TC-CHECKOUT-005 - checkout product added from search results', async ({
    authPage,
    productsPage,
    cartPage,
    checkoutPage,
  }) => {
    const { snapshot } = await registerAndGoToCheckout(
      authPage,
      productsPage,
      cartPage,
      checkoutPage,
      async () => {
        await productsPage.open();
        await productsPage.searchProduct(PRODUCT_SEARCH.dress);
        await productsPage.addVisibleProductToCart(0);
        await productsPage.viewCartFromModal();
      },
    );

    await checkoutPage.assertOrderReviewMatches(snapshot);
    await completeOrder(checkoutPage, 'REQ-CHECKOUT-001 search-result product checkout.');
  });

  test('TC-CHECKOUT-006 - checkout brand-filtered product', async ({
    authPage,
    productsPage,
    cartPage,
    checkoutPage,
  }) => {
    const { snapshot } = await registerAndGoToCheckout(
      authPage,
      productsPage,
      cartPage,
      checkoutPage,
      async () => {
        await productsPage.open();
        await productsPage.filterByBrand('Polo');
        await productsPage.addVisibleProductToCart(0);
        await productsPage.viewCartFromModal();
      },
    );

    await checkoutPage.assertOrderReviewMatches(snapshot);
    await completeOrder(checkoutPage, 'REQ-CHECKOUT-001 brand-filtered product checkout.');
  });

  test('TC-CHECKOUT-007 - checkout detail-page product with quantity greater than one', async ({
    authPage,
    productsPage,
    cartPage,
    checkoutPage,
  }) => {
    const { snapshot } = await registerAndGoToCheckout(
      authPage,
      productsPage,
      cartPage,
      checkoutPage,
      async () => {
        await productsPage.open();
        await productsPage.viewFirstProduct();
        await productsPage.addDetailProductWithQuantity(4);
        await productsPage.viewCartFromModal();
        await cartPage.expectQuantityForFirstProduct('4');
      },
    );

    await expect(snapshot[0].quantity).toBe('4');
    await checkoutPage.assertOrderReviewMatches(snapshot);
    await completeOrder(checkoutPage, 'REQ-CHECKOUT-001 product detail quantity checkout.');
  });

  test('TC-CHECKOUT-008 - checkout product added from Recommended Items', async ({
    authPage,
    productsPage,
    cartPage,
    checkoutPage,
  }) => {
    const { snapshot } = await registerAndGoToCheckout(
      authPage,
      productsPage,
      cartPage,
      checkoutPage,
      async () => {
        await productsPage.goto('/');
        await productsPage.addRecommendedProduct(0);
        await productsPage.viewCartFromModal();
      },
    );

    await checkoutPage.assertOrderReviewMatches(snapshot);
    await completeOrder(checkoutPage, 'REQ-CHECKOUT-001 recommended product checkout.');
  });

  test('TC-CHECKOUT-009 TC-CHECKOUT-010 - verify checkout address and order review before payment', async ({
    authPage,
    productsPage,
    cartPage,
    checkoutPage,
  }) => {
    const { user, snapshot } = await registerAndGoToCheckout(
      authPage,
      productsPage,
      cartPage,
      checkoutPage,
    );

    await checkoutPage.assertAddressMatches(user);
    await checkoutPage.assertOrderReviewMatches(snapshot);
  });

  test('TC-CHECKOUT-011 - place order and download invoice', async ({
    authPage,
    productsPage,
    cartPage,
    checkoutPage,
  }) => {
    await registerAndGoToCheckout(authPage, productsPage, cartPage, checkoutPage);
    await completeOrder(checkoutPage, 'REQ-CHECKOUT-001 invoice download checkout.');
    await checkoutPage.downloadInvoice();
  });

  test('TC-CHECKOUT-012 - checkout cannot proceed from empty cart', async ({ cartPage }) => {
    await cartPage.open();
    await cartPage.assertCheckoutUnavailableForEmptyCart();
  });

  test('TC-CHECKOUT-013 - guest checkout prompts login or registration', async ({
    productsPage,
    cartPage,
  }) => {
    await productsPage.open();
    await productsPage.addVisibleProductToCart(0);
    await productsPage.viewCartFromModal();
    await cartPage.proceedToCheckout();
    await cartPage.assertGuestLoginPromptVisible();
  });

  test('TC-CHECKOUT-014 TC-CHECKOUT-015 TC-CHECKOUT-016 - payment form blocks missing required card fields', async ({
    authPage,
    productsPage,
    cartPage,
    checkoutPage,
  }) => {
    await registerAndGoToCheckout(authPage, productsPage, cartPage, checkoutPage);
    await checkoutPage.placeOrder();

    await expectRequiredField(checkoutPage.nameOnCardInput, checkoutPage.payAndConfirmButton);
    await checkoutPage.nameOnCardInput.fill(DEFAULT_PAYMENT.nameOnCard);

    await expectRequiredField(checkoutPage.cardNumberInput, checkoutPage.payAndConfirmButton);
    await checkoutPage.cardNumberInput.fill(DEFAULT_PAYMENT.cardNumber);

    await expectRequiredField(checkoutPage.cvcInput, checkoutPage.payAndConfirmButton);
    await checkoutPage.cvcInput.fill(DEFAULT_PAYMENT.cvc);

    await expectRequiredField(checkoutPage.expiryMonthInput, checkoutPage.payAndConfirmButton);
    await checkoutPage.expiryMonthInput.fill(DEFAULT_PAYMENT.expiryMonth);

    await expectRequiredField(checkoutPage.expiryYearInput, checkoutPage.payAndConfirmButton);
    await expect(checkoutPage.orderPlacedHeading).toHaveCount(0);
  });

  test('TC-CHECKOUT-017 - removed product is absent before checkout', async ({
    authPage,
    productsPage,
    cartPage,
    checkoutPage,
    page,
  }) => {
    await authPage.registerNewUser(makeUser());
    await productsPage.open();
    await productsPage.addVisibleProductToCart(0);
    await productsPage.continueShoppingFromModal();
    await productsPage.addVisibleProductToCart(1);
    await productsPage.viewCartFromModal();
    await cartPage.assertCartHasAtLeast(2);

    const removedName = await cartPage.removeFirstProduct();
    const snapshot = await cartPage.getCartSnapshot();

    await cartPage.proceedToCheckout();
    await checkoutPage.assertCheckoutPageVisible();
    await expect(page.locator('#cart_info_table, #cart_info')).not.toContainText(removedName);
    await checkoutPage.assertOrderReviewMatches(snapshot);
    await completeOrder(checkoutPage, 'REQ-CHECKOUT-001 removed item checkout.');
  });

  test('TC-CHECKOUT-018 - cart contents persist after login before checkout', async ({
    authPage,
    productsPage,
    cartPage,
    checkoutPage,
  }) => {
    const user = makeUser();

    await authPage.registerNewUser(user);
    await authPage.safeClick(authPage.navLogout);

    await productsPage.open();
    await productsPage.addVisibleProductToCart(0);
    await productsPage.continueShoppingFromModal();

    await authPage.open();
    await authPage.login(user.email, user.password);
    await authPage.assertLoggedIn(user.name);

    await cartPage.open();
    await cartPage.assertCartHasAtLeast(1);
    const snapshot = await cartPage.getCartSnapshot();
    await cartPage.proceedToCheckout();
    await checkoutPage.assertCheckoutPageVisible();
    await checkoutPage.assertOrderReviewMatches(snapshot);
    await completeOrder(checkoutPage, 'REQ-CHECKOUT-001 persisted cart checkout.');
  });

  test('TC-CHECKOUT-019 - checkout flow is usable on Mobile Chrome viewport', async ({
    authPage,
    productsPage,
    cartPage,
    checkoutPage,
  }) => {
    await productsPage.page.setViewportSize({ width: 393, height: 852 });
    await registerAndGoToCheckout(authPage, productsPage, cartPage, checkoutPage);
    await completeOrder(checkoutPage, 'REQ-CHECKOUT-001 mobile checkout.');
  });

  test('TC-CHECKOUT-020 - checkout flow handles overlay cleanup without losing cart state', async ({
    authPage,
    productsPage,
    cartPage,
    checkoutPage,
  }) => {
    const { snapshot } = await registerAndGoToCheckout(
      authPage,
      productsPage,
      cartPage,
      checkoutPage,
      async () => {
        await productsPage.open();
        await productsPage.dismissAdIfPresent();
        await productsPage.addVisibleProductToCart(0);
        await productsPage.dismissAdIfPresent();
        await productsPage.viewCartFromModal();
      },
    );

    await checkoutPage.dismissAdIfPresent();
    await checkoutPage.assertOrderReviewMatches(snapshot);
    await completeOrder(checkoutPage, 'REQ-CHECKOUT-001 overlay-resilience checkout.');
  });
});

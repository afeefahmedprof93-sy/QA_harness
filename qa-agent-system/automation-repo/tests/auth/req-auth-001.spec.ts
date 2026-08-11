import type { Locator } from '@playwright/test';
import { makeUser } from '../../src/data/testData';
import { expect, test } from '../../src/utils/fixtures';

async function expectRequiredField(locator: Locator): Promise<void> {
  await expect(locator).toBeFocused();
  await expect
    .poll(async () =>
      locator.evaluate((element) => (element as HTMLInputElement).validity.valueMissing),
    )
    .toBe(true);
}

test.describe('REQ-AUTH-001 - Validate registration and login', () => {
  test('TC-AUTH-001 TC-AUTH-002 - register new user and delete account', async ({ authPage }) => {
    const user = makeUser();

    await authPage.completeRegistration(user);
    await authPage.deleteCurrentAccount();
  });

  test('TC-AUTH-003 TC-AUTH-004 - login with valid credentials and logout', async ({
    authPage,
    page,
  }) => {
    const user = makeUser();

    await authPage.completeRegistration(user);
    await authPage.safeClick(authPage.navLogout);
    await expect(authPage.loginHeading).toBeVisible();

    await authPage.login(user.email, user.password);
    await authPage.assertLoggedIn(user.name);
    await authPage.safeClick(authPage.navLogout);
    await expect(page).toHaveURL(/login/);

    await authPage.login(user.email, user.password);
    await authPage.deleteCurrentAccount();
  });

  test('TC-AUTH-005 - login with invalid email and password', async ({ authPage }) => {
    await authPage.open();
    await authPage.login('invalid-user@example.com', 'WrongPass123!');
    await expect(authPage.loginError).toBeVisible();
  });

  test('TC-AUTH-006 - login validation when email is missing', async ({ authPage }) => {
    await authPage.open();
    await authPage.loginPasswordInput.fill('Password123!');
    await authPage.loginButton.click();

    await expectRequiredField(authPage.loginEmailInput);
  });

  test('TC-AUTH-007 - login validation when password is missing', async ({ authPage }) => {
    const user = makeUser();

    await authPage.open();
    await authPage.loginEmailInput.fill(user.email);
    await authPage.loginButton.click();

    await expectRequiredField(authPage.loginPasswordInput);
  });

  test('TC-AUTH-008 - register with existing email address', async ({ authPage }) => {
    const user = makeUser();

    await authPage.completeRegistration(user);
    await authPage.safeClick(authPage.navLogout);

    await authPage.open();
    await authPage.startSignup('Duplicate User', user.email);
    await expect(authPage.duplicateEmailError).toBeVisible();

    await authPage.login(user.email, user.password);
    await authPage.deleteCurrentAccount();
  });

  test('TC-AUTH-009 - signup validation when name is missing', async ({ authPage }) => {
    await authPage.open();
    await authPage.signupEmailInput.fill(makeUser().email);
    await authPage.signupButton.click();

    await expectRequiredField(authPage.signupNameInput);
  });

  test('TC-AUTH-010 - signup validation when email is missing', async ({ authPage }) => {
    await authPage.open();
    await authPage.signupNameInput.fill('QA Auth User');
    await authPage.signupButton.click();

    await expectRequiredField(authPage.signupEmailInput);
  });

  test('TC-AUTH-011 - registration account-info form enforces required fields', async ({
    authPage,
  }) => {
    const user = makeUser();

    await authPage.open();
    await authPage.startSignup(user.name, user.email);
    await expect(authPage.accountInfoHeading).toBeVisible();
    await authPage.createAccount();

    await expectRequiredField(authPage.passwordInput);
    await expect(authPage.accountCreatedHeading).toHaveCount(0);
  });

  test('TC-AUTH-012 - deleted account cannot log in again', async ({ authPage }) => {
    const user = makeUser();

    await authPage.completeRegistration(user);
    await authPage.deleteCurrentAccount();
    await authPage.open();
    await authPage.login(user.email, user.password);

    await expect(authPage.loginError).toBeVisible();
  });
});

test.describe('REQ-AUTH-001 - Mobile registration and login regression', () => {
  test.use({ viewport: { width: 375, height: 667 } });

  test('TC-AUTH-013 - registration and login flow on Mobile Chrome viewport', async ({
    authPage,
  }) => {
    const user = makeUser({ name: 'QA Mobile User' });

    await authPage.completeRegistration(user);
    await authPage.safeClick(authPage.navLogout);
    await expect(authPage.loginHeading).toBeVisible();

    await authPage.login(user.email, user.password);
    await authPage.assertLoggedIn(user.name);
    await authPage.deleteCurrentAccount();
  });
});

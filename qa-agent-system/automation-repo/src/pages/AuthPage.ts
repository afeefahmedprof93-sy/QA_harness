import { expect, type Locator, type Page } from '@playwright/test';
import type { UserData } from '../data/testData';
import { BasePage } from './BasePage';

export class AuthPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  get loginHeading(): Locator {
    return this.page.locator('h2', { hasText: 'Login to your account' });
  }

  get loginEmailInput(): Locator {
    return this.page.locator('[data-qa="login-email"]');
  }

  get loginPasswordInput(): Locator {
    return this.page.locator('[data-qa="login-password"]');
  }

  get loginButton(): Locator {
    return this.page.locator('[data-qa="login-button"]');
  }

  get loginError(): Locator {
    return this.page.locator('p', { hasText: 'Your email or password is incorrect!' });
  }

  get signupHeading(): Locator {
    return this.page.locator('h2', { hasText: 'New User Signup!' });
  }

  get signupNameInput(): Locator {
    return this.page.locator('[data-qa="signup-name"]');
  }

  get signupEmailInput(): Locator {
    return this.page.locator('[data-qa="signup-email"]');
  }

  get signupButton(): Locator {
    return this.page.locator('[data-qa="signup-button"]');
  }

  get duplicateEmailError(): Locator {
    return this.page.locator('p', { hasText: 'Email Address already exist!' });
  }

  get accountInfoHeading(): Locator {
    return this.page.locator('h2.title b', { hasText: 'Enter Account Information' });
  }

  get titleMrRadio(): Locator {
    return this.page.locator('#id_gender1');
  }

  get titleMrsRadio(): Locator {
    return this.page.locator('#id_gender2');
  }

  get passwordInput(): Locator {
    return this.page.locator('[data-qa="password"]');
  }

  get dobDaySelect(): Locator {
    return this.page.locator('[data-qa="days"]');
  }

  get dobMonthSelect(): Locator {
    return this.page.locator('[data-qa="months"]');
  }

  get dobYearSelect(): Locator {
    return this.page.locator('[data-qa="years"]');
  }

  get firstNameInput(): Locator {
    return this.page.locator('[data-qa="first_name"]');
  }

  get lastNameInput(): Locator {
    return this.page.locator('[data-qa="last_name"]');
  }

  get companyInput(): Locator {
    return this.page.locator('[data-qa="company"]');
  }

  get address1Input(): Locator {
    return this.page.locator('[data-qa="address"]');
  }

  get address2Input(): Locator {
    return this.page.locator('[data-qa="address2"]');
  }

  get countrySelect(): Locator {
    return this.page.locator('[data-qa="country"]');
  }

  get stateInput(): Locator {
    return this.page.locator('[data-qa="state"]');
  }

  get cityInput(): Locator {
    return this.page.locator('[data-qa="city"]');
  }

  get zipcodeInput(): Locator {
    return this.page.locator('[data-qa="zipcode"]');
  }

  get mobileNumberInput(): Locator {
    return this.page.locator('[data-qa="mobile_number"]');
  }

  get createAccountButton(): Locator {
    return this.page.locator('[data-qa="create-account"]');
  }

  get accountCreatedHeading(): Locator {
    return this.page.locator('[data-qa="account-created"]');
  }

  get accountDeletedHeading(): Locator {
    return this.page.locator('[data-qa="account-deleted"]');
  }

  get continueButton(): Locator {
    return this.page.locator('[data-qa="continue-button"]');
  }

  async open(): Promise<void> {
    await this.goto('/login');
    await expect(this.loginHeading).toBeVisible();
    await expect(this.signupHeading).toBeVisible();
  }

  async startSignup(name: string, email: string): Promise<void> {
    await expect(this.signupHeading).toBeVisible();
    await this.signupNameInput.fill(name);
    await this.signupEmailInput.fill(email);
    await this.signupButton.click();
  }

  async login(email: string, password: string): Promise<void> {
    await expect(this.loginHeading).toBeVisible();
    await this.loginEmailInput.fill(email);
    await this.loginPasswordInput.fill(password);
    await this.loginButton.click();
  }

  async fillAccountDetails(user: UserData): Promise<void> {
    await expect(this.accountInfoHeading).toBeVisible();
    await (user.title === 'Mr' ? this.titleMrRadio : this.titleMrsRadio).check();
    await this.passwordInput.fill(user.password);
    await this.dobDaySelect.selectOption(user.dob.day);
    await this.dobMonthSelect.selectOption(user.dob.month);
    await this.dobYearSelect.selectOption(user.dob.year);
    await this.firstNameInput.fill(user.firstName);
    await this.lastNameInput.fill(user.lastName);
    await this.companyInput.fill(user.company);
    await this.address1Input.fill(user.address1);
    await this.address2Input.fill(user.address2);
    await this.countrySelect.selectOption(user.country);
    await this.stateInput.fill(user.state);
    await this.cityInput.fill(user.city);
    await this.zipcodeInput.fill(user.zipcode);
    await this.mobileNumberInput.fill(user.mobileNumber);
  }

  async createAccount(): Promise<void> {
    await this.createAccountButton.click();
  }

  async assertAccountCreated(): Promise<void> {
    await expect(this.accountCreatedHeading).toContainText('Account Created!', {
      ignoreCase: true,
    });
    await this.continueButton.click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  async completeRegistration(user: UserData): Promise<void> {
    await this.open();
    await this.startSignup(user.name, user.email);
    await this.fillAccountDetails(user);
    await this.createAccount();
    await this.assertAccountCreated();
    await this.assertLoggedIn(user.name);
  }

  async registerNewUser(user: UserData): Promise<void> {
    await this.completeRegistration(user);
  }

  async deleteCurrentAccount(): Promise<void> {
    await this.safeClick(this.navDeleteAccount);
    await expect(this.accountDeletedHeading).toContainText('Account Deleted!', {
      ignoreCase: true,
    });
  }

  async deleteCurrentAccountIfPresent(): Promise<void> {
    if (!(await this.navDeleteAccount.isVisible({ timeout: 2000 }).catch(() => false))) {
      return;
    }

    await this.page.goto('/delete_account', { waitUntil: 'domcontentloaded' });
    if (!(await this.accountDeletedHeading.isVisible({ timeout: 5000 }).catch(() => false))) {
      return;
    }

    await expect(this.accountDeletedHeading).toContainText('Account Deleted!', {
      ignoreCase: true,
    });
    if (await this.continueButton.isVisible({ timeout: 2000 }).catch(() => false)) {
      await this.continueButton.click();
    }
  }
}

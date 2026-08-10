export interface UserData {
  name: string;
  email: string;
  password: string;
  title: 'Mr' | 'Mrs';
  dob: { day: string; month: string; year: string };
  firstName: string;
  lastName: string;
  company: string;
  address1: string;
  address2: string;
  country: string;
  state: string;
  city: string;
  zipcode: string;
  mobileNumber: string;
}

export interface PaymentData {
  nameOnCard: string;
  cardNumber: string;
  cvc: string;
  expiryMonth: string;
  expiryYear: string;
}

export const DEFAULT_PASSWORD = 'Password123!';

export function generateEmail(prefix = 'qa.agent'): string {
  return `${prefix}.${Date.now()}.${Math.floor(Math.random() * 100000)}@example.com`;
}

export function makeUser(overrides: Partial<UserData> = {}): UserData {
  return {
    name: 'QA Test User',
    email: generateEmail(),
    password: DEFAULT_PASSWORD,
    title: 'Mr',
    dob: { day: '10', month: '5', year: '1990' },
    firstName: 'QA',
    lastName: 'User',
    company: 'Codex QA',
    address1: '123 Test Street',
    address2: 'Suite 1',
    country: 'United States',
    state: 'New York',
    city: 'New York',
    zipcode: '10001',
    mobileNumber: '15551234567',
    ...overrides,
  };
}

export const DEFAULT_PAYMENT: PaymentData = {
  nameOnCard: 'QA Test User',
  cardNumber: '4111111111111111',
  cvc: '123',
  expiryMonth: '12',
  expiryYear: '2028',
};

export const PRODUCT_SEARCH = {
  dress: 'dress',
  tshirt: 'tshirt',
};

# Context Index

Read this first. Open the full context files only when product behavior is unclear.

## Product

- Base URL: `https://automationexercise.com/`
- Type: e-commerce practice site for UI and API automation.
- Main areas: authentication, products, cart, checkout, contact/subscription, navigation, APIs.

## High-Risk Areas

- Account creation, login, logout, and cleanup.
- Cart persistence before and after login.
- Checkout address and order review correctness.
- Payment validation, order confirmation, and invoice download.
- Product search, category filters, brand filters, and add-to-cart modal behavior.
- Responsive navigation and footer subscription.
- Ads or overlays interrupting clicks.

## Data Rules

- Use unique emails for registration.
- Delete test accounts when the flow supports cleanup.
- Use dummy payment data only.
- Use harmless local text fixtures for uploads.

## Automation Style

- Playwright Test with TypeScript.
- Page Object Model under `automation-repo/src/pages/`.
- Fixtures under `automation-repo/src/utils/fixtures.ts`.
- Test data under `automation-repo/src/data/`.
- Specs under `automation-repo/tests/<module>/`.
- Test titles must include tracker test case IDs.

## Full References

- `automationexercise-domain.md`: full product/domain notes.
- `domain-rules.json`: machine-readable data rules, risk areas, and automation style.

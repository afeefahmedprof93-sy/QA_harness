# Automation Exercise Domain Context

## Product Identity

Automation Exercise is a full e-commerce practice website for QA automation and API testing. It is intended for automation engineers to practice UI and API test coverage.

Base URL: `https://automationexercise.com/`

## Primary Navigation

- Home
- Products
- Cart
- Signup / Login
- Test Cases
- API Testing
- Video Tutorials
- Contact us

## Main Business Domains

### Authentication and Account

- New user signup starts from `Signup / Login`.
- Registration collects account info, date of birth, newsletter flags, address, country, state, city, zipcode, and mobile number.
- Successful account creation displays `ACCOUNT CREATED!`.
- Logged-in state displays `Logged in as username`.
- Account deletion displays `ACCOUNT DELETED!`.
- Existing email signup displays `Email Address already exist!`.
- Invalid login displays `Your email or password is incorrect!`.

### Product Catalog

- Products are listed with name, price, image, add-to-cart action, and product detail link.
- Product detail page should expose product name, category, price, availability, condition, and brand.
- Search is available from the Products page.
- Category filters include Women, Men, and Kids with subcategories.
- Brand filters include Polo, H&M, Madame, Mast & Harbour, Babyhug, Allen Solly Junior, Kookie Kids, and Biba.

### Cart

- Users can add products from product lists, detail pages, and recommended items.
- Add-to-cart opens a confirmation modal with View Cart and Continue Shopping.
- Cart should display product name, price, quantity, and total.
- Cart supports product removal.
- Cart contents should persist after login in the covered official workflow.

### Checkout and Orders

- Checkout can be reached from cart.
- Users can register while checkout, register before checkout, or login before checkout.
- Checkout shows address details and order review.
- Payment requires name on card, card number, CVC, expiry month, and expiry year.
- Successful purchase displays `Your order has been placed successfully!`.
- Invoice can be downloaded after purchase.

### Contact and Subscription

- Contact Us form collects name, email, subject, message, and optional file upload.
- Contact form success message is `Success! Your details have been submitted successfully.`
- Subscription appears in footer on Home and Cart pages.
- Subscription success message is `You have been successfully subscribed!`.

### Scrolling and Navigation

- Footer contains Subscription.
- Scroll-up can be done using the bottom-right arrow or manual scroll.
- Hero copy includes `Full-Fledged practice website for Automation Engineers`.

## Official UI Regression Baseline

The site publishes 26 official UI test cases covering registration, login, contact form, product catalog, search, subscription, cart, checkout, address, invoice, categories, brands, review, recommendations, and scrolling.

Source: https://automationexercise.com/test_cases

## Official API Surface

Known API endpoints:

| API | Method | Endpoint | Expected Result |
|---|---|---|---|
| Get all products | GET | `/api/productsList` | 200, all products list |
| Unsupported products method | POST | `/api/productsList` | 405 |
| Get all brands | GET | `/api/brandsList` | 200, all brands list |
| Unsupported brands method | PUT | `/api/brandsList` | 405 |
| Search product | POST | `/api/searchProduct` | 200 with `search_product` |
| Search missing parameter | POST | `/api/searchProduct` | 400 |
| Verify valid login | POST | `/api/verifyLogin` | 200, user exists |
| Verify login missing email | POST | `/api/verifyLogin` | 400 |
| Unsupported verifyLogin method | DELETE | `/api/verifyLogin` | 405 |
| Verify invalid login | POST | `/api/verifyLogin` | 404 |
| Create account | POST | `/api/createAccount` | 201 |
| Delete account | DELETE | `/api/deleteAccount` | 200 |
| Update account | PUT | `/api/updateAccount` | 200 |
| Get user by email | GET | `/api/getUserDetailByEmail` | 200 |

Source: https://automationexercise.com/api_list

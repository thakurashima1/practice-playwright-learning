
const { test, expect } = require('@playwright/test');

const { CartPage } = require('../../src/pages/CartPage');
const { CheckoutPage } = require('../../src/pages/CheckoutPage');

// Billing Address test data
const billingAddress = {
  country: 'India',
  postalCode: '160036',
  houseNumber: '12',
  street: 'Test Street',
  city: 'Chandigarh',
  state: 'Punjab'
};

// Common A6 checkout flow
async function prepareCheckout(page) {
  const cartPage = new CartPage(page);
  const checkoutPage = new CheckoutPage(page);

  // Step 1: Open homepage
  await cartPage.navigateToHome();

  // Step 2: Add Pliers
  await cartPage.selectProduct('Pliers');
  await cartPage.addProductToCart(1);

  // Step 3: Return to homepage
  await cartPage.returnToHome();

  // Step 4: Add Hammer
  await cartPage.selectProduct('Hammer');
  await cartPage.addProductToCart(2);

  // Step 5: Navigate to cart
  await cartPage.navigateToCart();

  // Step 6: Proceed to checkout
  await checkoutPage.proceedFromCart();

  // Step 7: Login with valid credentials
  const email = process.env.TOOLSHOP_CUSTOMER_EMAIL;
  const password = process.env.TOOLSHOP_CUSTOMER_PASSWORD;

  if (!email || !password) {
    throw new Error('Customer credentials are missing from .env');
  }

  await checkoutPage.signInIfRequired(email, password);

  return checkoutPage;
}

test.describe('A7 - Checkout Validation', () => {

  // A7.4 - Missing Postal Code
  test('A7.4 - Verify validation for missing postal code', async ({ page }) => {

    const checkoutPage = await prepareCheckout(page);

    const addressWithoutPostalCode = {
      ...billingAddress,
      postalCode: ''
    };

    await checkoutPage.fillBillingAddress(addressWithoutPostalCode);

    await expect(
      page.getByLabel(/postal code/i)
    ).toHaveValue('');

    await checkoutPage.proceedFromBillingAddress();

    await checkoutPage.verifyBillingAddressPage();

    console.log('A7.4 completed successfully');
  });

  // A7.5 - Payment Method Not Selected
  test('A7.5 - Verify validation when payment method is not selected', async ({ page }) => {

    const checkoutPage = await prepareCheckout(page);

    // Fill complete Billing Address
    await checkoutPage.fillBillingAddress(billingAddress);

    // Proceed to Payment
    await checkoutPage.proceedFromBillingAddress();

    // Verify Payment page
    await expect(
      page.getByRole('heading', { name: 'Payment' })
    ).toBeVisible();

    // Verify no payment method is selected
    const paymentDropdown = page.getByRole('combobox', {
      name: 'Payment Method'
    });

    await expect(paymentDropdown).toHaveValue('');

    // Verify Check Payment button is disabled
    const checkPaymentButton = page.getByRole('button', {
      name: 'Check payment'
    });

    await expect(checkPaymentButton).toBeDisabled();

    console.log('A7.5 completed successfully');
    console.log('Payment method is not selected.');
    console.log('Check payment button is disabled.');
  });

});

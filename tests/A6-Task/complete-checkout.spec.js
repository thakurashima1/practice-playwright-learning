
const { test } = require('@playwright/test');

const { CartPage } = require('../../src/pages/CartPage');
const { CheckoutPage } = require('../../src/pages/CheckoutPage');

test.describe('A6 - Complete Full Checkout', () => {

  test('A6.1 - Complete checkout and verify order confirmation', async ({ page }) => {

    const cartPage = new CartPage(page);
    const checkoutPage = new CheckoutPage(page);

    // Customer credentials from .env
    const email = process.env.TOOLSHOP_CUSTOMER_EMAIL;
    const password = process.env.TOOLSHOP_CUSTOMER_PASSWORD;

    // Validate credentials
    if (!email || !password) {
      throw new Error(
        'TOOLSHOP_CUSTOMER_EMAIL or TOOLSHOP_CUSTOMER_PASSWORD is missing from .env'
      );
    }

    // Billing address test data
    const billingAddress = {
      country: 'India',
      postalCode: '160036',
      houseNumber: '12',
      street: 'Test Street',
      city: 'Chandigarh',
      state: 'Punjab'
    };

    // Step 1: Open homepage
    await cartPage.navigateToHome();

    // Step 2: Select Pliers
    await cartPage.selectProduct('Pliers');

    // Step 3: Add Pliers to cart
    await cartPage.addProductToCart(1);

    // Step 4: Return to homepage
    await cartPage.returnToHome();

    // Step 5: Select Hammer
    await cartPage.selectProduct('Hammer');

    // Step 6: Add Hammer to cart
    await cartPage.addProductToCart(2);

    // Step 7: Navigate to cart
    await cartPage.navigateToCart();

    // Step 8: Proceed to checkout
    await checkoutPage.proceedFromCart();

    // Step 9: Login with registered customer
    await checkoutPage.signInIfRequired(email, password);

    // Step 10: Fill billing address
    await checkoutPage.fillBillingAddress(billingAddress);

    // Step 11: Proceed to payment
    await checkoutPage.proceedFromBillingAddress();

    // Step 12: Select Cash on Delivery
    await checkoutPage.selectCashOnDelivery();

    // Step 13: Click Check Payment
    await checkoutPage.checkPayment();

    // Step 14: Verify payment success message
    await checkoutPage.verifyPaymentSuccess();

    // Step 15: Confirm order
    await checkoutPage.confirmOrder();

    // Step 16: Verify order confirmation and invoice
    const invoice = await checkoutPage.verifyOrderConfirmation();

    console.log('A6 completed successfully');
    console.log('Final invoice:', invoice);

  });

});

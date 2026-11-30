
const { expect } = require('@playwright/test');

class CheckoutPage {
  constructor(page) {
    this.page = page;

    // Checkout button
    this.proceedToCheckoutButton = page.getByRole('button', {
      name: 'Proceed to checkout'
    });

    // Sign In form
    this.emailInput = page.getByTestId('email');
    this.passwordInput = page.getByPlaceholder('Your password');

    this.loginButton = page.getByRole('button', {
      name: 'Login',
      exact: true
    });

    // Already logged-in message
    this.alreadyLoggedInMessage = page.getByText(
      /you are already logged in/i
    );

    // Billing Address
    this.countryDropdown = page.getByLabel('Country');
    this.postalCodeInput = page.getByLabel(/postal code/i);
    this.houseNumberInput = page.getByLabel(/house number/i);
    this.streetInput = page.getByLabel('Street');
    this.cityInput = page.getByLabel('City');
    this.stateInput = page.getByLabel('State');

    // Payment
    this.paymentDropdown = page.getByRole('combobox', {
      name: 'Payment Method'
    });

    this.checkPaymentButton = page.getByRole('button', {
      name: 'Check payment',
      exact: true
    });

    this.paymentSuccessMessage = page.getByText(
      'Payment was successful',
      { exact: true }
    );

    // Order confirmation
    this.confirmButton = page.getByRole('button', {
      name: 'Confirm',
      exact: true
    });
  }

  // Step 1: Proceed from cart
  async proceedFromCart() {
    await expect(this.proceedToCheckoutButton).toBeVisible();

    await this.proceedToCheckoutButton.click();

    await expect(this.page).toHaveURL(/checkout/);

    console.log('Navigated from cart to checkout');
  }

  // Step 2: Sign in or continue with existing session
  async signInIfRequired(email, password) {

    if (
      await this.alreadyLoggedInMessage.isVisible().catch(() => false)
    ) {
      console.log('User is already logged in');

    } else {

      await expect(this.emailInput).toBeVisible();
      await this.emailInput.fill(email);

      await expect(this.passwordInput).toBeVisible();
      await this.passwordInput.fill(password);

      await expect(this.loginButton).toBeVisible();
      await this.loginButton.click();

      console.log('Login submitted');

      // Verify successful login
      await expect(this.alreadyLoggedInMessage).toBeVisible();
    }

    // Proceed to billing address
    await expect(this.proceedToCheckoutButton).toBeVisible();

    await this.proceedToCheckoutButton.click();

    await expect(
      this.page.getByRole('heading', {
        name: 'Billing Address'
      })
    ).toBeVisible();

    console.log('Navigated to Billing Address page');
  }

  // Step 3: Fill billing address
  async fillBillingAddress(address) {
    await expect(this.countryDropdown).toBeVisible();

    await this.countryDropdown.selectOption({
      label: address.country
    });

    await this.postalCodeInput.fill(address.postalCode);
    await this.houseNumberInput.fill(address.houseNumber);
    await this.streetInput.fill(address.street);
    await this.cityInput.fill(address.city);
    await this.stateInput.fill(address.state);

    console.log('Billing address filled successfully');
  }

  // Step 4: Submit billing address
  async proceedFromBillingAddress() {
    await expect(this.proceedToCheckoutButton).toBeVisible();

    await this.proceedToCheckoutButton.click();

    await expect(
      this.page.getByRole('heading', {
        name: 'Payment'
      })
    ).toBeVisible();

    console.log('Navigated to Payment page');
  }

  // Step 5: Select Cash on Delivery
  async selectCashOnDelivery() {
    await expect(this.paymentDropdown).toBeVisible();

    await this.paymentDropdown.selectOption({
      label: 'Cash on Delivery'
    });

    console.log('Cash on Delivery selected');
  }

  // Step 6: Click Check Payment
  async checkPayment() {
    await expect(this.checkPaymentButton).toBeVisible();
    await expect(this.checkPaymentButton).toBeEnabled();

    await this.checkPaymentButton.click();

    console.log('Check payment button clicked');
  }

  // Step 7: Verify payment success
  async verifyPaymentSuccess() {
    await expect(this.paymentSuccessMessage).toBeVisible();

    console.log('Payment was successful message verified');
  }

  // Step 8: Confirm order
  async confirmOrder() {
    await expect(this.confirmButton).toBeVisible();
    await expect(this.confirmButton).toBeEnabled();

    await this.confirmButton.click();

    console.log('Confirm button clicked');
  }

  // Step 9: Verify order confirmation and invoice
  async verifyOrderConfirmation() {
    const confirmationMessage = this.page.getByText(
      /Thanks for your order!/i
    );

    await expect(confirmationMessage).toBeVisible();

    const invoiceMessage = this.page.getByText(/INV-\d+/);

    await expect(invoiceMessage).toBeVisible();

    const invoiceText = await invoiceMessage.innerText();

    console.log('Order confirmation verified');
    console.log('Invoice details:', invoiceText);

    return invoiceText;
  }
}

module.exports = { CheckoutPage };

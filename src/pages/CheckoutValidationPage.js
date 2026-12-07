
const { expect } = require('@playwright/test');

class CheckoutPage {
  constructor(page) {
    this.page = page;

    // Cart
    this.proceedToCheckoutButton = page.getByRole('button', {
      name: 'Proceed to checkout'
    });

    // Login
    this.emailInput = page.getByTestId('email');
    this.passwordInput = page.getByPlaceholder('Your password');

    this.loginButton = page.getByRole('button', {
      name: 'Login',
      exact: true
    });

    // Billing Address
    this.billingAddressHeading = page.getByRole('heading', {
      name: 'Billing Address'
    });

    this.countryInput = page.getByLabel('Country');
    this.postalCodeInput = page.getByLabel(/postal code/i);
    this.houseNumberInput = page.getByLabel(/house number/i);
    this.streetInput = page.getByLabel('Street');
    this.cityInput = page.getByLabel('City');
    this.stateInput = page.getByLabel('State');

    // Payment
    this.paymentHeading = page.getByRole('heading', {
      name: 'Payment'
    });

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

    this.paymentRequiredMessage = page.getByText(
      'Payment method is required.',
      { exact: true }
    );

    // Order confirmation
    this.confirmButton = page.getByRole('button', {
      name: 'Confirm',
      exact: true
    });

    this.orderConfirmationMessage = page.getByText(
      /Thanks for your order!/i
    );

    this.invoiceNumber = page.getByText(/INV-\d+/);
  }

  // A6 - Proceed from Cart
  async proceedFromCart() {
    await expect(this.proceedToCheckoutButton).toBeVisible();
    await this.proceedToCheckoutButton.click();
    await expect(this.emailInput).toBeVisible();

    console.log('Navigated to Sign In page');
  }

  // A6 - Login
  async signInIfRequired(email, password) {
    if (await this.emailInput.isVisible().catch(() => false)) {
      await this.emailInput.fill(email);
      await this.passwordInput.fill(password);
      await this.loginButton.click();

      await expect(this.billingAddressHeading).toBeVisible({
        timeout: 20000
      });

      console.log('Customer logged in successfully');
    } else {
      await expect(this.billingAddressHeading).toBeVisible();
      console.log('Customer already logged in');
    }
  }

  // A6 / A7 - Fill Billing Address
  async fillBillingAddress(address) {
    await this.countryInput.selectOption({
      label: address.country
    });

    await this.postalCodeInput.fill(address.postalCode ?? '');
    await this.houseNumberInput.fill(address.houseNumber);
    await this.streetInput.fill(address.street);
    await this.cityInput.fill(address.city);
    await this.stateInput.fill(address.state);

    console.log('Billing address filled successfully');
  }

  // A6 / A7 - Proceed from Billing Address
  async proceedFromBillingAddress() {
    await this.proceedToCheckoutButton.click();

    console.log('Proceed to checkout clicked');
  }

  // A6 - Select Cash on Delivery
  async selectCashOnDelivery() {
    await this.paymentDropdown.selectOption({
      label: 'Cash on Delivery'
    });

    console.log('Cash on Delivery selected');
  }

  // A6 / A7 - Check Payment
  async checkPayment() {
    await this.checkPaymentButton.click();

    console.log('Check payment button clicked');
  }

  // A6 - Verify payment success
  async verifyPaymentSuccess() {
    await expect(this.paymentSuccessMessage).toBeVisible();
  }

  // A6 - Confirm order
  async confirmOrder() {
    await this.confirmButton.click();
  }

  // A6 - Verify order confirmation
  async verifyOrderConfirmation() {
    await expect(this.orderConfirmationMessage).toBeVisible();
    await expect(this.invoiceNumber).toBeVisible();

    const invoice = await this.invoiceNumber.textContent();

    console.log('Order confirmation verified:', invoice);

    return invoice;
  }

  // A7 - Verify Billing Address page
  async verifyBillingAddressPage() {
    await expect(this.billingAddressHeading).toBeVisible();
  }

  // A7 - Verify Payment page
  async verifyPaymentPage() {
    await expect(this.paymentHeading).toBeVisible();
    await expect(this.paymentDropdown).toBeVisible();
  }

  // A7 - Verify no payment method selected
  async verifyNoPaymentMethodSelected() {
    await expect(this.paymentDropdown).toHaveValue('');
  }

  // A7 - Verify payment method required message
  async verifyPaymentMethodRequired() {
    await expect(this.paymentRequiredMessage).toBeVisible();
  }
}

module.exports = { CheckoutPage };

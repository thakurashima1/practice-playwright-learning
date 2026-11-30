
const { expect } = require('@playwright/test');

class CartPage {
  constructor(page) {
    this.page = page;

    // Homepage locators
    this.productNames = page.getByTestId('product-name');
    this.homeLink = page.getByRole('link', { name: 'Home' });

    // Product detail locators
    this.addToCartButton = page.getByTestId('add-to-cart');

    // Cart navigation
    this.navCart = page.getByTestId('nav-cart');

    // Cart table
    this.cartRows = page.getByRole('row');
  }

  // Open homepage
  async navigateToHome() {
    await this.page.goto('/');

    await expect(this.productNames.first()).toBeVisible();

    console.log('Homepage opened');
  }

  // Select product
  async selectProduct(productName) {
    const product = this.productNames.filter({
      hasText: new RegExp(`^\\s*${productName}\\s*$`, 'i')
    });

    await expect(product).toHaveCount(1);

    await product.click();

    await expect(this.addToCartButton).toBeVisible();

    const heading = this.page.locator('h1').first();

    await expect(heading).toBeVisible();

    await expect(heading).toContainText(
      new RegExp(productName, 'i')
    );

    console.log(
      'Selected product:',
      (await heading.innerText()).trim()
    );
  }

  // Add product and verify cart count
  async addProductToCart(expectedCount) {
    await expect(this.addToCartButton).toBeEnabled();

    await this.addToCartButton.click();

    await expect(this.navCart).toHaveText(
      String(expectedCount)
    );

    console.log(`Product added. Cart count: ${expectedCount}`);
  }

  // Return to homepage without full reload
  async returnToHome() {
    await expect(this.homeLink).toBeVisible();

    await this.homeLink.click();

    await expect(this.productNames.first()).toBeVisible();

    console.log('Returned to homepage');
  }

  // Navigate to cart
  async navigateToCart() {
    await expect(this.navCart).toBeVisible();

    await this.navCart.click();

    await expect(this.page).toHaveURL(/\/checkout/);

    await expect(
      this.page.getByText('Cart', { exact: true }).first()
    ).toBeVisible();

    // Verify both cart products are available
    await this.verifyProductInCart('Pliers');
    await this.verifyProductInCart('Hammer');

    console.log('Cart page opened successfully');
  }

  // Get cart rows
  async getProductRows() {
    const rows = await this.cartRows.allTextContents();

    console.log('Cart rows:', rows);

    return rows;
  }

  // Locate product row
  getProductRow(productName) {
    return this.cartRows.filter({
      has: this.page.getByText(productName, { exact: true })
    });
  }

  // Verify product in cart
  async verifyProductInCart(productName) {
    const row = this.getProductRow(productName);

    await expect(row).toBeVisible();

    console.log(`${productName} verified in cart`);
  }

  // Convert price text into number
  convertPriceToNumber(priceText) {
    const price = Number(priceText.replace(/[^0-9.]/g, ''));

    if (Number.isNaN(price)) {
      throw new Error(`Invalid price: ${priceText}`);
    }

    return price;
  }

  // Get unit price
  async getProductPrice(productName) {
    const row = this.getProductRow(productName);

    await expect(row).toBeVisible();

    const cells = row.getByRole('cell');

    const priceText = await cells.nth(2).innerText();

    return this.convertPriceToNumber(priceText);
  }

  // Update quantity and verify subtotal recalculation
  async updateProductQuantity(productName, quantity) {
    const row = this.getProductRow(productName);

    await expect(row).toBeVisible();

    const quantityInput = row.getByRole('spinbutton', {
      name: `Quantity for ${productName}`
    });

    await expect(quantityInput).toBeVisible();

    const unitPrice = await this.getProductPrice(productName);

    const expectedSubtotal = unitPrice * quantity;

    await quantityInput.fill(String(quantity));

    await quantityInput.press('Tab');

    await expect(quantityInput).toHaveValue(String(quantity));

    // Verify application recalculates the product subtotal
    await expect.poll(
      async () => this.getProductSubtotal(productName),
      { timeout: 10000 }
    ).toBeCloseTo(expectedSubtotal, 2);

    console.log(`${productName} quantity updated to ${quantity}`);
    console.log(`${productName} expected subtotal: ${expectedSubtotal}`);
  }

  // Get product subtotal
  async getProductSubtotal(productName) {
    const row = this.getProductRow(productName);

    await expect(row).toBeVisible();

    const cells = row.getByRole('cell');

    const subtotalText = await cells.nth(3).innerText();

    return this.convertPriceToNumber(subtotalText);
  }

  // Get grand total
  async getGrandTotal() {
    const totalRow = this.cartRows.filter({
      has: this.page.getByText('Total', { exact: true })
    }).last();

    await expect(totalRow).toBeVisible();

    const totalText = await totalRow.innerText();

    return this.convertPriceToNumber(totalText);
  }

  // Verify product subtotal
  async verifySubtotal(productName, expectedTotal) {
    const actualTotal = await this.getProductSubtotal(productName);

    console.log(`${productName} actual subtotal: ${actualTotal}`);
    console.log(`${productName} expected subtotal: ${expectedTotal}`);

    expect(actualTotal).toBeCloseTo(expectedTotal, 2);
  }

  // Verify grand total
  async verifyGrandTotal(expectedTotal) {
    const totalRow = this.cartRows.filter({
      has: this.page.getByText('Total', { exact: true })
    }).last();

    await expect(totalRow).toBeVisible();

    await expect.poll(
      async () => this.getGrandTotal(),
      {
        message: 'Grand total should match the sum of product subtotals',
        timeout: 10000
      }
    ).toBeCloseTo(expectedTotal, 2);

    console.log('Grand total verified:', expectedTotal);
  }
}

// IMPORTANT: Named export
module.exports = { CartPage };

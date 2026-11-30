
const { test } = require('@playwright/test');

// IMPORTANT: Named import must match CartPage.js export
const { CartPage } = require('../../src/pages/CartPage');

test.describe('A5 - Cart Quantity and Total Verification', () => {

  test('A5.1 - Add two products and verify quantity and cart totals', async ({ page }) => {

    const cartPage = new CartPage(page);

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

    // Step 8: Print cart rows
    await cartPage.getProductRows();

    // Step 9: Verify products
    await cartPage.verifyProductInCart('Pliers');
    await cartPage.verifyProductInCart('Hammer');

    // Step 10: Get original unit prices
    const pliersPrice = await cartPage.getProductPrice('Pliers');
    const hammerPrice = await cartPage.getProductPrice('Hammer');

    console.log('Pliers unit price:', pliersPrice);
    console.log('Hammer unit price:', hammerPrice);

    // Step 11: Update Pliers quantity to 2
    await cartPage.updateProductQuantity('Pliers', 2);

    const expectedPliersTotal = pliersPrice * 2;

    await cartPage.verifySubtotal(
      'Pliers',
      expectedPliersTotal
    );

    // Step 12: Update Hammer quantity to 2
    await cartPage.updateProductQuantity('Hammer', 2);

    const expectedHammerTotal = hammerPrice * 2;

    await cartPage.verifySubtotal(
      'Hammer',
      expectedHammerTotal
    );

    // Step 13: Calculate expected grand total
    const expectedGrandTotal =
      expectedPliersTotal + expectedHammerTotal;

    console.log('Expected grand total:', expectedGrandTotal);

    // Step 14: Verify grand total
    await cartPage.verifyGrandTotal(expectedGrandTotal);

    console.log('A5 test completed successfully');
  });

});

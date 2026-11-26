
const { test, expect } = require('@playwright/test');


// TEST CASE 1: Access homepage using saved session

test('A2 - Customer can access homepage using saved session', async ({ page }) => {

    // Open Toolshop homepage
    await page.goto('/');

    // Verify customer is already logged in
    await expect(
        page.locator('[data-test="nav-menu"]')
    ).toContainText('Jane Doe');

    console.log('Customer is logged in on homepage');

});


// TEST CASE 2: Access account page using saved session

test('A2 - Customer can access account page using saved session', async ({ page }) => {

    // Open customer account page
    await page.goto('/account');

    // Verify account page URL
    await expect(page).toHaveURL(/\/account/);

    // Verify customer is logged in
    await expect(
        page.locator('[data-test="nav-menu"]')
    ).toContainText('Jane Doe');

    console.log('Customer session reused on account page');

});

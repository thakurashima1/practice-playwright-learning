

const { test } = require('@playwright/test');
const { LoginPage } = require('../../src/pages/LoginPage');

test('A2 - Reuse saved customer session without login', async ({ page }) => {

    // Step 1: Open Toolshop homepage

    await page.goto('/');

    console.log('Toolshop homepage opened');

    // Step 2: Verify saved authentication is reused

    const loginPage = new LoginPage(page);

    await loginPage.verifyAuthenticatedUser(
        process.env.TOOLSHOP_CUSTOMER_NAME
    );

    console.log('Saved customer session reused successfully');

});

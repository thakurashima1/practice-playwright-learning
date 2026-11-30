

const { test, expect } = require('@playwright/test');
const path = require('node:path');
const fs = require('node:fs');

const { LoginPage } = require('../../src/pages/LoginPage');

const authFile = path.join(
    __dirname,
    '../../playwright/.auth/customer.json'
);

test('A2 - Login once and save customer session', async ({ page }) => {

    // Step 1: Read customer credentials from environment

    const email = process.env.TOOLSHOP_CUSTOMER_EMAIL;
    const password = process.env.TOOLSHOP_CUSTOMER_PASSWORD;
    const customerName = process.env.TOOLSHOP_CUSTOMER_NAME;

    expect(email, 'Customer email is missing in .env').toBeTruthy();
    expect(password, 'Customer password is missing in .env').toBeTruthy();
    expect(customerName, 'Customer name is missing in .env').toBeTruthy();

    // Step 2: Open login page

    const loginPage = new LoginPage(page);

    await loginPage.navigate();

    console.log('Toolshop login page opened');

    // Step 3: Login using customer credentials

    await loginPage.login(email, password);

    console.log('Customer login submitted');

    // Step 4: Verify successful authentication

    await loginPage.verifyAuthenticatedUser(customerName);

    console.log('Customer authenticated successfully');

    // Step 5: Create authentication directory

    fs.mkdirSync(path.dirname(authFile), {
        recursive: true
    });

    // Step 6: Save authenticated session

    await page.context().storageState({
        path: authFile
    });

    console.log('Customer authentication state saved');

});

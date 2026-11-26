
const { test: setup, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');

// STEP 1: Authentication file location

const authDir = path.resolve(
    __dirname,
    '../../playwright/.auth'
);

const authFile = path.join(authDir, 'customer.json');


// STEP 2: Login setup test

setup('A2 - Login once and save customer session', async ({ page }) => {

    // STEP 3: Customer credentials

    const email = 'customer@practicesoftwaretesting.com';
    const password = 'welcome01';


    // STEP 4: Create authentication folder

    fs.mkdirSync(authDir, {
        recursive: true
    });


    // STEP 5: Open Toolshop login page

    await page.goto('/auth/login');

    console.log('Login page opened');


    // STEP 6: Enter customer email

    await page.locator('[data-test="email"]')
        .fill(email);


    // STEP 7: Enter customer password

    await page.locator('[data-test="password"]')
        .fill(password);


    // STEP 8: Click Login button

    await page.locator('[data-test="login-submit"]')
        .click();


    // STEP 9: Verify successful login

    await expect(
        page.locator('[data-test="nav-menu"]')
    ).toContainText('Jane Doe', {
        timeout: 15000
    });

    console.log('Customer login successful');


    // STEP 10: Save authenticated session

    await page.context().storageState({
        path: authFile
    });

    console.log('Customer session saved successfully');

});

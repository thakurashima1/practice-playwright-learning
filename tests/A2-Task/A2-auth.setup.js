
const { test, expect } = require('@playwright/test');
const { randomUUID } = require('node:crypto');
const path = require('node:path');
const fs = require('node:fs');

const { LoginPage } = require('../../src/pages/LoginPage');

const authFile = path.join(
    __dirname,
    '../../playwright/.auth/customer.json'
);

test('A2 - Register customer, login once and save session', async ({ request, page }) => {

    // STEP 1: Generate unique customer credentials
    const runId = randomUUID();

    const customer = {
        first_name: 'Heena',
        last_name: 'QA',
        email: `heena_a2_${runId}@yopmail.com`,
        password: process.env.TOOLSHOP_PASSWORD
    };

    const apiURL = process.env.TOOLSHOP_API_URL;

    expect(customer.password).toBeTruthy();
    expect(apiURL).toBeTruthy();

    console.log('A2 customer email:', customer.email);

    // STEP 2: Register customer through API
    const registerResponse = await request.post(
        `${apiURL}/users/register`,
        {
            data: customer
        }
    );

    console.log(
        'Registration status:',
        registerResponse.status()
    );

    expect(
        registerResponse.status(),
        'A2 customer registration should return HTTP 201'
    ).toBe(201);

    // STEP 3: Open login page
    const loginPage = new LoginPage(page);

    await loginPage.navigate();

    console.log('Toolshop login page opened');

    // STEP 4: Login through UI using the newly registered account
    await loginPage.login(
        customer.email,
        customer.password
    );

    console.log('A2 customer login submitted');

    // STEP 5: Verify successful login
    await loginPage.verifySuccessfulLogin();

    console.log('A2 customer login successful');

    // STEP 6: Verify authenticated user menu
    await expect(loginPage.navMenu).toBeVisible({
        timeout: 15000
    });

    // STEP 7: Create authentication directory
    fs.mkdirSync(path.dirname(authFile), {
        recursive: true
    });

    // STEP 8: Save authenticated session
    await page.context().storageState({
        path: authFile
    });

    console.log('Customer authentication state saved');
});

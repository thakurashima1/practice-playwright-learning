
const { test, expect } = require('@playwright/test');
const { randomUUID } = require('node:crypto');
const { LoginPage } = require('../../src/pages/LoginPage');

test('A1 - Register through API and Login through UI @smoke @regression', async ({ request, page }) => {

    // ========================================
    // STEP 1: GENERATE UNIQUE CUSTOMER DATA
    // ========================================

    const runId = randomUUID();

    const customer = {
        first_name: 'Heena',
        last_name: 'QA',
        email: `heenaqa_${runId}@yopmail.com`,
        password: process.env.TOOLSHOP_PASSWORD
    };

    const apiURL = process.env.TOOLSHOP_API_URL;

    expect(customer.password, 'Password must be configured in .env').toBeTruthy();
    expect(apiURL, 'API URL must be configured in .env').toBeTruthy();

    console.log('Customer email:', customer.email);

    // ========================================
    // STEP 2: REGISTER CUSTOMER THROUGH API
    // ========================================

    const registerResponse = await request.post(
        `${apiURL}/users/register`,
        {
            data: customer
        }
    );

    console.log('Registration status:', registerResponse.status());

    // ========================================
    // STEP 3: VALIDATE API RESPONSE
    // ========================================

    expect(
        registerResponse.status(),
        'Customer registration should return HTTP 201'
    ).toBe(201);

    const responseBody = await registerResponse.json();

    expect(responseBody.email).toBe(customer.email);
    expect(responseBody.first_name).toBe(customer.first_name);
    expect(responseBody.last_name).toBe(customer.last_name);

    console.log('Customer registered successfully through API');

    // ========================================
    // STEP 4: OPEN TOOLSHOP LOGIN PAGE
    // ========================================

    const loginPage = new LoginPage(page);

    await loginPage.navigate();

    console.log('Login page opened');

    // ========================================
    // STEP 5: LOGIN THROUGH UI
    // ========================================

    await loginPage.login(
        customer.email,
        customer.password
    );

    // ========================================
    // STEP 6: VERIFY LOGIN
    // ========================================

    await loginPage.verifySuccessfulLogin();

    console.log('Customer login successful');

});

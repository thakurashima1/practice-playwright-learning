
const { test, expect } = require('@playwright/test');

test('A1 - Register through API and Login through UI', async ({ request, page }) => {

    

    const runId = Date.now();

    const customer = {
        first_name: 'heena',
        last_name: 'qa',
        email: `heenaqa1@yopmail.com`,
        password: 'Heena@2031'
    };

    console.log('New customer email:', customer.email);


 

    const registerResponse = await request.post(
        'https://api.practicesoftwaretesting.com/users/register',
        {
            data: customer
        }
    );

    console.log('Registration status:', registerResponse.status());

    const responseBody = await registerResponse.json();

    console.log('Registration response:', responseBody);


    expect(registerResponse.status()).toBe(201);

    
    expect(responseBody.email).toBe(customer.email);

    expect(responseBody.first_name).toBe(customer.first_name);

    expect(responseBody.last_name).toBe(customer.last_name);

    console.log('Customer registered successfully through API');


  

    await page.goto(
        'https://practicesoftwaretesting.com/auth/login'
    );

    console.log('Login page opened');


   

    await page.locator('[data-test="email"]')
        .fill(customer.email);

    await page.locator('[data-test="password"]')
        .fill(customer.password);


    
    await page.locator('[data-test="login-submit"]')
        .click();


  

    await expect(page).not.toHaveURL(/\/auth\/login/);

    console.log('Customer login successful');

});

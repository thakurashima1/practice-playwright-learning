
const { expect } = require('@playwright/test');
const { randomUUID } = require('node:crypto');

async function createA8User(request) {

    // Read configuration from .env
    const apiURL = process.env.TOOLSHOP_API_URL;
    const password = process.env.TOOLSHOP_PASSWORD;

    expect(
        apiURL,
        'API URL must be configured in .env'
    ).toBeTruthy();

    expect(
        password,
        'Password must be configured in .env'
    ).toBeTruthy();

    // Generate unique customer data
    const runId = randomUUID();

    const customer = {
        first_name: 'A8',
        last_name: 'LoginQA',
        email: `a8login_${runId}@yopmail.com`,
        password: password
    };

    // Register customer through API
    const registerResponse = await request.post(
        `${apiURL.replace(/\/$/, '')}/users/register`,
        {
            data: customer
        }
    );

    console.log(
        'A8 Registration Status:',
        registerResponse.status()
    );

    // Validate registration response
    expect(
        registerResponse.status(),
        'Customer registration should return HTTP 201'
    ).toBe(201);

    const responseBody = await registerResponse.json();

    expect(responseBody.email).toBe(customer.email);
    expect(responseBody.first_name).toBe(customer.first_name);
    expect(responseBody.last_name).toBe(customer.last_name);

    console.log(
        'A8 customer registered successfully:',
        customer.email
    );

    return customer;
}

// Export factory function
module.exports = { createA8User };


const { test, expect } = require('@playwright/test');
const { getProducts } = require('../../src/utils/apihelper');

// Test 1: Validate Products API status and response structure
test('A9.1 - Validate GET Products API response', async ({ request }) => {

    const response = await getProducts(request);

    // Validate HTTP status
    expect(response.status()).toBe(200);

    const responseBody = await response.json();

    // Validate main response structure
    expect(responseBody).toHaveProperty('current_page');
    expect(responseBody).toHaveProperty('data');
    expect(responseBody).toHaveProperty('per_page');
    expect(responseBody).toHaveProperty('last_page');
    expect(responseBody).toHaveProperty('total');

    // Validate pagination field types
    expect(typeof responseBody.current_page).toBe('number');
    expect(typeof responseBody.per_page).toBe('number');
    expect(typeof responseBody.last_page).toBe('number');
    expect(typeof responseBody.total).toBe('number');

    // Validate products array
    expect(Array.isArray(responseBody.data)).toBe(true);
    expect(responseBody.data.length).toBeGreaterThan(0);

    // Validate individual product fields
    for (const product of responseBody.data) {

        expect(product.id).toBeTruthy();
        expect(typeof product.name).toBe('string');
        expect(product.name.length).toBeGreaterThan(0);

        expect(typeof product.description).toBe('string');
        expect(typeof product.price).toBe('number');

        expect(typeof product.in_stock).toBe('boolean');
        expect(typeof product.is_rental).toBe('boolean');
        expect(typeof product.is_location_offer).toBe('boolean');
        expect(typeof product.is_eco_friendly).toBe('boolean');

        expect(product.product_image).toBeTruthy();
        expect(product.category).toBeTruthy();
        expect(product.brand).toBeTruthy();
    }
});

// Test 2: Validate pagination details on first page
test('A9.2 - Validate first page pagination', async ({ request }) => {

    const response = await getProducts(request, 1);

    expect(response.status()).toBe(200);

    const responseBody = await response.json();

    expect(responseBody.current_page).toBe(1);
    expect(responseBody.data.length).toBe(responseBody.per_page);

    expect(responseBody.total).toBeGreaterThan(0);
    expect(responseBody.last_page).toBeGreaterThan(0);

    console.log('First Page:', responseBody.current_page);
    console.log('Products Per Page:', responseBody.per_page);
    console.log('Total Products:', responseBody.total);
    console.log('Last Page:', responseBody.last_page);
});

// Test 3: Validate pagination on second page
test('A9.3 - Validate second page pagination', async ({ request }) => {

    const firstPageResponse = await getProducts(request, 1);
    const secondPageResponse = await getProducts(request, 2);

    expect(firstPageResponse.status()).toBe(200);
    expect(secondPageResponse.status()).toBe(200);

    const firstPageBody = await firstPageResponse.json();
    const secondPageBody = await secondPageResponse.json();

    // Validate requested page number
    expect(secondPageBody.current_page).toBe(2);

    // Validate products are returned
    expect(secondPageBody.data.length).toBeGreaterThan(0);

    // Validate page size
    expect(secondPageBody.data.length).toBeLessThanOrEqual(
        secondPageBody.per_page
    );

    // Validate products are different between pages
    const firstPageIds = firstPageBody.data.map(product => product.id);
    const secondPageIds = secondPageBody.data.map(product => product.id);

    const duplicateProducts = firstPageIds.filter(id =>
        secondPageIds.includes(id)
    );

    expect(duplicateProducts).toHaveLength(0);
});

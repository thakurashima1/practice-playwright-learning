
const { test, expect } = require('@playwright/test');

test('A10 - Mock Products API and verify empty state', async ({ page, context }) => {

    let productsApiIntercepted = false;

    // Intercept Products API
    await context.route('**/*', async (route) => {

        const request = route.request();
        const url = new URL(request.url());

        if (
            url.hostname === 'api.practicesoftwaretesting.com' &&
            url.pathname === '/products'
        ) {

            productsApiIntercepted = true;

            console.log('SUCCESS: PRODUCTS API INTERCEPTED');

            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify({
                    current_page: 1,
                    data: [],
                    from: null,
                    last_page: 1,
                    per_page: 9,
                    to: null,
                    total: 0
                })
            });

        } else {
            await route.continue();
        }
    });

    // Open application
    await page.goto('/');

    // Wait for Products API response
    await expect.poll(() => productsApiIntercepted).toBe(true);

    console.log('API INTERCEPTION VERIFIED');

    // Verify empty state
    const emptyStateMessage = page.getByText(
        'There are no products found.',
        { exact: true }
    );

    await expect(emptyStateMessage).toBeVisible();

    // Verify no product cards
    const productCards = page.locator('a.card[data-test^="product-"]');

    await expect(productCards).toHaveCount(0);

});

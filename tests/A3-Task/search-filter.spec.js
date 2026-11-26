
const { test, expect } = require('@playwright/test');

test('A3 - Search Product and Apply Filters', async ({ page }) => {

    // =====================================
    // STEP 1: OPEN TOOLSHOP
    // =====================================

    await page.goto('/');

    console.log('Toolshop homepage opened');


    // =====================================
    // STEP 2: SEARCH FOR PRODUCT
    // =====================================

    const searchBox = page.locator(
        '[data-test="search-query"]'
    );

    await expect(searchBox).toBeVisible();

    await searchBox.fill('Leather toolbelt');

    await page.locator('[data-test="search-submit"]').click();

    console.log('Product search submitted');


    // =====================================
    // STEP 3: VERIFY SEARCH RESULTS
    // =====================================

    const productNames = page.locator(
        '[data-test="product-name"]'
    );

    const searchedProduct = productNames.filter({
        hasText: /Leather toolbelt/i
    });

    await expect(searchedProduct.first()).toBeVisible();

    console.log('Leather toolbelt found in search results');


    // =====================================
    // STEP 4: APPLY CATEGORY FILTER
    // =====================================

    const categoryCheckbox = page.getByRole('checkbox', {
        name: 'Tool Belts',
        exact: true
    });

    await expect(categoryCheckbox).toBeVisible();

    await categoryCheckbox.check();

    await expect(categoryCheckbox).toBeChecked();

    console.log('Category filter applied: Tool Belts');


    // =====================================
    // STEP 5: APPLY BRAND FILTER
    // =====================================

    const brandCheckbox = page.getByRole('checkbox', {
        name: 'ForgeFlex Tools',
        exact: true
    });

    await expect(brandCheckbox).toBeVisible();

    await brandCheckbox.check();

    await expect(brandCheckbox).toBeChecked();

    console.log('Brand filter applied: ForgeFlex Tools');


    // =====================================
    // STEP 6: VERIFY FILTERED RESULTS
    // =====================================

    const filteredProducts = page.locator(
        '[data-test="product-name"]'
    );

    const filteredProduct = filteredProducts.filter({
        hasText: /Leather toolbelt/i
    });

    await expect(filteredProduct.first()).toBeVisible();

    // Verify matching product names
    const productList = await filteredProducts.allTextContents();

    console.log('Filtered products:', productList);

    expect(productList.length).toBeGreaterThan(0);

    for (const productName of productList) {

        expect(productName.toLowerCase()).toContain(
            'leather toolbelt'
        );

    }

    console.log('Product search and filters verified successfully');

});

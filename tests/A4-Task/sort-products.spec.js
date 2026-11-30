
const { test, expect } = require('@playwright/test');



// 1: READ PRODUCT NAMES

async function getProductNames(page) {

    const productNames = page.locator(
        '[data-test="product-name"]'
    );

    await expect(productNames.first()).toBeVisible();

    const names = await productNames.allTextContents();

    return names
        .map(name => name.trim())
        .filter(Boolean);
}



// 2: READ PRODUCT PRICES

async function getProductPrices(page) {

    const productPrices = page.locator(
        '[data-test="product-price"]'
    );

    await expect(productPrices.first()).toBeVisible();

    const priceTexts = await productPrices.allTextContents();

    return priceTexts.map(priceText => {

        const price = Number(
            priceText.replace(/[^0-9.]/g, '')
        );

        if (!Number.isFinite(price)) {
            throw new Error(`Invalid product price: ${priceText}`);
        }

        return price;

    });

}



//  3: VERIFY NAME ORDER

function isNameSorted(names, direction) {

    return names.every((name, index) => {

        if (index === 0) {
            return true;
        }

        const comparison = names[index - 1].localeCompare(
            name,
            undefined,
            { sensitivity: 'base' }
        );

        return direction === 'asc'
            ? comparison <= 0
            : comparison >= 0;

    });

}



// 4: VERIFY PRICE ORDER


function isPriceSorted(prices, direction) {

    return prices.every((price, index) => {

        if (index === 0) {
            return true;
        }

        return direction === 'asc'
            ? prices[index - 1] <= price
            : prices[index - 1] >= price;

    });

}


//  1: NAME A TO Z

test('A4 - Sort products by Name A to Z', async ({ page }) => {

    await page.goto('/');

    console.log('Toolshop homepage opened');

    // Select Name A to Z
    await page.locator('[data-test="sort"]')
        .selectOption({ label: 'Name (A - Z)' });

    // Wait until displayed names are alphabetically sorted
    await expect.poll(
        async () => {
            const names = await getProductNames(page);

            return names.length > 0 &&
                isNameSorted(names, 'asc');
        },
        { timeout: 5000 }
    ).toBe(true);


    // Final verification
    const actualNames = await getProductNames(page);

    expect(isNameSorted(actualNames, 'asc')).toBe(true);

    console.log('Name A to Z sorting verified');
    console.log('Actual product order:', actualNames);

    await page.waitForTimeout(5000);

});



// 2: NAME Z TO A

test('A4 - Sort products by Name Z to A', async ({ page }) => {

    await page.goto('/');

    console.log('Toolshop homepage opened');

    // Select Name Z to A
    await page.locator('[data-test="sort"]')
        .selectOption({ label: 'Name (Z - A)' });


    // Wait until displayed names are reverse sorted
    await expect.poll(
        async () => {
            const names = await getProductNames(page);

            return names.length > 0 &&
                isNameSorted(names, 'desc');
        },
        { timeout: 5000 }
    ).toBe(true);


    // Final verification
    const actualNames = await getProductNames(page);

    expect(isNameSorted(actualNames, 'desc')).toBe(true);

    console.log('Name Z to A sorting verified');
    console.log('Actual product order:', actualNames);

    await page.waitForTimeout(3000);


});



//3: PRICE LOW TO HIGH


test('A4 - Sort products by Price Low to High', async ({ page }) => {

    await page.goto('/');

    console.log('Toolshop homepage opened');


    // Select Price Low to High
    await page.locator('[data-test="sort"]')
        .selectOption({ label: 'Price (Low - High)' });

    // Wait until displayed prices are ascending
    await expect.poll(
        async () => {
            const prices = await getProductPrices(page);

            return prices.length > 0 &&
                isPriceSorted(prices, 'asc');
        },
        { timeout: 5000 }
    ).toBe(true);



    // Final verification
    const actualPrices = await getProductPrices(page);

    expect(isPriceSorted(actualPrices, 'asc')).toBe(true);

    console.log('Price Low to High sorting verified');
    console.log('Actual prices:', actualPrices);

    await page.waitForTimeout(5000);

});


//  4: PRICE HIGH TO LOW


test('A4 - Sort products by Price High to Low', async ({ page }) => {

    await page.goto('/');

    console.log('Toolshop homepage opened');

    // Select Price High to Low
    await page.locator('[data-test="sort"]')
        .selectOption({ label: 'Price (High - Low)' });

    // Wait until displayed prices are descending
    await expect.poll(
        async () => {
            const prices = await getProductPrices(page);

            return prices.length > 0 &&
                isPriceSorted(prices, 'desc');
        },
        { timeout: 50000 }
    ).toBe(true);



    // Final verification
    const actualPrices = await getProductPrices(page);

    expect(isPriceSorted(actualPrices, 'desc')).toBe(true);

    console.log('Price High to Low sorting verified');
    console.log('Actual prices:', actualPrices);

    await page.waitForTimeout(5000);

});



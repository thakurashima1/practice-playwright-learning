
const { test } = require('@playwright/test');
const { ProductSortingPage } = require('../../src/pages/ProductSortingPage');

test.describe('A4 - Product Sorting @regression', () => {

    let sortingPage;

    // Runs before each test
    test.beforeEach(async ({ page }) => {

        sortingPage = new ProductSortingPage(page);

        await sortingPage.navigate();

        console.log('Toolshop homepage opened');
    });

    // A4.1 - Name A-Z
    test('A4.1 - Sort products by Name A-Z', async () => {

        await sortingPage.selectSortingOption('Name (A - Z)');

        await sortingPage.verifyNameSorting('AZ');

        console.log('Products sorted by Name A-Z successfully');
    });

    // A4.2 - Name Z-A
    test('A4.2 - Sort products by Name Z-A', async () => {

        await sortingPage.selectSortingOption('Name (Z - A)');

        await sortingPage.verifyNameSorting('ZA');

        console.log('Products sorted by Name Z-A successfully');
    });

    // A4.3 - Price Low-High
    test('A4.3 - Sort products by Price Low-High', async () => {

        await sortingPage.selectSortingOption('Price (Low - High)');

        await sortingPage.verifyPriceSorting('LOW_HIGH');

        console.log('Products sorted by Price Low-High successfully');
    });

    // A4.4 - Price High-Low
    test('A4.4 - Sort products by Price High-Low', async () => {

        await sortingPage.selectSortingOption('Price (High - Low)');

        await sortingPage.verifyPriceSorting('HIGH_LOW');

        console.log('Products sorted by Price High-Low successfully');
    });

});

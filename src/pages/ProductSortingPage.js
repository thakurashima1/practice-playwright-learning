
const { expect } = require('@playwright/test');

class ProductSortingPage {
    constructor(page) {
        this.page = page;

        // Locators
        this.sortDropdown = page.getByTestId('sort');
        this.productNames = page.getByTestId('product-name');
        this.productPrices = page.getByTestId('product-price');
    }

    // Navigate to Toolshop homepage
    async navigate() {
        await this.page.goto('/');
    }

    // Select sorting option
    async selectSortingOption(option) {
        await expect(this.sortDropdown).toBeVisible();

        await this.sortDropdown.selectOption({
            label: option
        });
    }

    // Get product names
    async getProductNames() {
        await expect(this.productNames.first()).toBeVisible();

        return await this.productNames.allTextContents();
    }

    // Get product prices
    async getProductPrices() {
        await expect(this.productPrices.first()).toBeVisible();

        const prices = await this.productPrices.allTextContents();

        return prices.map(price =>
            Number(price.replace(/[^0-9.]/g, ''))
        );
    }

    // Verify product names sorting
    async verifyNameSorting(order) {
        await expect.poll(async () => {

            const names = await this.getProductNames();

            if (names.length < 2) {
                return false;
            }

            const actualNames = names.map(name =>
                name.trim().toLowerCase()
            );

            const expectedNames = [...actualNames].sort((a, b) =>
                a.localeCompare(b)
            );

            if (order === 'ZA') {
                expectedNames.reverse();
            }

            return JSON.stringify(actualNames) ===
                JSON.stringify(expectedNames);

        }, {
            message: `Products should be sorted by name in ${order} order`,
            timeout: 10000
        }).toBe(true);
    }

    // Verify product prices sorting
    async verifyPriceSorting(order) {
        await expect.poll(async () => {

            const prices = await this.getProductPrices();

            if (prices.length < 2 || prices.some(price => !Number.isFinite(price))) {
                return false;
            }

            return prices.every((price, index) => {

                if (index === 0) {
                    return true;
                }

                if (order === 'LOW_HIGH') {
                    return prices[index - 1] <= price;
                }

                return prices[index - 1] >= price;
            });

        }, {
            message: `Products should be sorted by price in ${order} order`,
            timeout: 10000
        }).toBe(true);
    }
}

module.exports = { ProductSortingPage };

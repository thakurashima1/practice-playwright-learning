
const { expect } = require('@playwright/test');

class ProductSearchPage {

    constructor(page) {
        this.page = page;

        // Search locators
        this.searchBox = page.getByTestId('search-query');
        this.searchButton = page.getByTestId('search-submit');

        // Product locator
        this.productNames = page.getByTestId('product-name');

        // Category filter
        this.categoryCheckbox = page.getByRole('checkbox', {
            name: 'Tool Belts',
            exact: true
        });

        // Brand filter
        this.brandCheckbox = page.getByRole('checkbox', {
            name: 'ForgeFlex Tools',
            exact: true
        });
    }

    // Open Toolshop homepage
    async navigate() {
        await this.page.goto('/');
    }

    // Search product
    async searchProduct(productName) {
        await this.searchBox.fill(productName);
        await this.searchButton.click();
    }

    // Verify search results
    async verifySearchResults(productName) {

        const matchingProducts = this.productNames.filter({
            hasText: new RegExp(productName, 'i')
        });

        await expect(matchingProducts.first()).toBeVisible();

        return matchingProducts;
    }

    // Apply category filter
    async applyCategoryFilter() {

        await expect(this.categoryCheckbox).toBeVisible();

        await this.categoryCheckbox.check();

        await expect(this.categoryCheckbox).toBeChecked();
    }

    // Apply brand filter
    async applyBrandFilter() {

        await expect(this.brandCheckbox).toBeVisible();

        await this.brandCheckbox.check();

        await expect(this.brandCheckbox).toBeChecked();
    }

    // Get product names
    async getProductNames() {

        await expect(this.productNames.first()).toBeVisible();

        return await this.productNames.allTextContents();
    }

    // Verify filtered products
    async verifyFilteredProducts(productName) {

        const productList = await this.getProductNames();

        expect(productList.length).toBeGreaterThan(0);

        for (const name of productList) {

            expect(name.toLowerCase()).toContain(
                productName.toLowerCase()
            );
        }

        return productList;
    }
}

module.exports = { ProductSearchPage };

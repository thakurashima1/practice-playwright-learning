
const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({

    // A4 test folder
    testDir: './tests/A4-Task',

    // A4 test file
    testMatch: '**/sort-products.spec.js',

    timeout: 60000,

    expect: {
        timeout: 15000
    },

    reporter: 'list',

    workers: 1,

    use: {
        baseURL: 'https://practicesoftwaretesting.com',
        headless: false
    }

});

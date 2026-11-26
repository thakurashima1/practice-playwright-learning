
const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({

    testDir: './tests/A3-Task',

    testMatch: '**/search-filter.spec.js',

    timeout: 60000,

    expect: {
        timeout: 15000
    },

    reporter: 'list',

    use: {
        baseURL: 'https://practicesoftwaretesting.com',
        headless: false
    }

});

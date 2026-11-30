
// @ts-check

require('dotenv').config();

const { defineConfig } = require('@playwright/test');
const path = require('node:path');

// ========================================
// COMMON CONFIGURATION
// ========================================

const authFile = path.join(
    __dirname,
    'playwright',
    '.auth',
    'customer.json'
);

module.exports = defineConfig({

    // All assessment test folders
    testDir: './tests',

    timeout: 90000,

    expect: {
        timeout: 15000
    },

    reporter: 'list',

    fullyParallel: false,

    workers: 1,

    use: {
        baseURL: process.env.TOOLSHOP_BASE_URL,
        testIdAttribute: 'data-test',
        headless: false,
        trace: 'on-first-retry'
    },

    // ========================================
    // PROJECTS: A1, A2, A3, A4, A5
    // ========================================

    projects: [

        // A2: LOGIN AND SAVE SESSION
        {
            name: 'setup',

            testMatch: '**/A2-Task/A2-auth.setup.js'
        },

        // A2: REUSE SAVED SESSION
        {
            name: 'customer-tests',

            testMatch: '**/A2-Task/customer-session.spec.js',

            dependencies: ['setup'],

            use: {
                storageState: authFile
            }
        },

        // A1: API REGISTRATION + UI LOGIN
        {
            name: 'a1-toolshop',

            testMatch: '**/ToolShop/a1-register-api-login-ui.spec.js'
        },

        // A3: PRODUCT SEARCH AND FILTERS
        {
            name: 'a3-search-filter',

            testMatch: '**/A3-Task/search-filter.spec.js'
        },

        // A4: PRODUCT SORTING
        {
            name: 'a4-sort-products',

            testMatch: '**/A4-Task/sort-products.spec.js'
        },

        // A5: SHOPPING CART AND QUANTITY
        {
            name: 'a5-cart',

            testMatch: '**/A5-Task/cart-quantity-total.spec.js'
        }

    ]

});

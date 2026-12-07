
// Load environment variables from .env
require('dotenv').config();

const { defineConfig } = require('@playwright/test');
const path = require('node:path');

// A2 authentication storage file
const authFile = path.join(
    __dirname,
    'playwright',
    '.auth',
    'customer.json'
);

module.exports = defineConfig({

    // Common test directory
    testDir: './tests',

    // Test execution settings
    timeout: 90000,

    expect: {
        timeout: 15000
    },

    reporter: 'list',

    fullyParallel: false,

    workers: 1,

    // Common browser configuration
    use: {
        baseURL: process.env.TOOLSHOP_BASE_URL,
        headless: false,
        trace: 'on-first-retry',
        testIdAttribute: 'data-test'
    },

    // Assessment projects
    projects: [

        // A2: Login and save session
        {
            name: 'setup',
            testMatch: '**/A2-Task/A2-auth.setup.js'
        },

        // A2: Reuse saved session
        {
            name: 'customer-tests',
            testMatch: '**/A2-Task/customer-session.spec.js',
            dependencies: ['setup'],
            use: {
                storageState: authFile
            }
        },

        // A1: API registration and UI login
        {
            name: 'a1-toolshop',
            testMatch: '**/ToolShop/a1-register-api-login-ui.spec.js'
        },

        // A3: Product search and filters
        {
            name: 'a3-search-filter',
            testMatch: '**/A3-Task/search-filter.spec.js'
        },

        // A4: Product sorting
        {
            name: 'a4-sort-products',
            testMatch: '**/A4-Task/sort-products.spec.js'
        },

        // A5: Shopping cart and quantity
        {
            name: 'a5-cart',
            testMatch: '**/A5-Task/cart-quantity-total.spec.js'
        },

        // A8: Parameterized login
        {
            name: 'a8-login',
            testMatch: '**/A8-Task/login-parameterized.spec.js'
        },

        // A9: Pure API testing
        {
            name: 'a9-api',
            testMatch: '**/A9-Task/products-api.spec.js',
            use: {
                baseURL: process.env.TOOLSHOP_API_URL
            }
        },

       {
    name: 'a10-mock-api',
    testMatch: '**/A10-Task/empty-products-mock.spec.js',
    use: {
        serviceWorkers: 'block'
    }
},






// Module B: Conduit application
{
    name: 'conduit',
    testMatch: '**/Conduit/**/*.spec.js',
    use: {
        baseURL: 'https://conduit.bondaracademy.com',
    }
}

    ]

});

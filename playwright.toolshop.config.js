

const { defineConfig } = require('@playwright/test');
const path = require('node:path');

// Saved authentication file location
const authFile = path.join(
    __dirname,
    'playwright',
    '.auth',
    'customer.json'
);

module.exports = defineConfig({

    // A2 test folder
    testDir: './tests/A2-Task',

    timeout: 60000,

    reporter: 'list',

    use: {
        baseURL: 'https://practicesoftwaretesting.com',
        headless: false
    },

    projects: [

        // Login and save session
        {
            name: 'setup',
            testMatch: '**/A2-auth.setup.js'
        },

        // Reuse saved session
        {
            name: 'customer-tests',
            testMatch: '**/customer-session.spec.js',
            dependencies: ['setup'],
            use: {
                storageState: authFile
            }
        }

    ]

});



const { test, expect } = require('@playwright/test');

const { LoginPage } = require('../../src/pages/LoginPage');
const { createA8User } = require('../../src/utils/A8UserFactory');

test.describe('A8 - Parameterized Login Tests', () => {

    const scenarios = [
        {
            name: 'A8.1 - Login with valid credentials',
            type: 'valid-login'
        },
        {
            name: 'A8.2 - Login with wrong password',
            type: 'wrong-password'
        },
        {
            name: 'A8.3 - Login with empty fields',
            type: 'empty-fields'
        },
        {
            name: 'A8.4 - Login with invalid email format',
            type: 'invalid-email'
        }
    ];

    for (const scenario of scenarios) {

        test(scenario.name, async ({ page, request }) => {

            const loginPage = new LoginPage(page);

            await loginPage.navigate();

            // A8.1 - Valid Login
            if (scenario.type === 'valid-login') {

                const user = await createA8User(request);

                await loginPage.login(
                    user.email,
                    user.password
                );

                await loginPage.verifySuccessfulLogin();

                await loginPage.verifyAuthenticatedUser(
                    `${user.first_name} ${user.last_name}`
                );
            }

            // A8.2 - Wrong Password
            else if (scenario.type === 'wrong-password') {

                const user = await createA8User(request);

                const wrongPassword = `${user.password}WrongA8!`;

                await loginPage.login(
                    user.email,
                    wrongPassword
                );

                await loginPage.verifyInvalidCredentials();

                await expect(page).toHaveURL(
                    /\/auth\/login(?:[/?#]|$)/
                );
            }

            // A8.3 - Empty Fields
            else if (scenario.type === 'empty-fields') {

                await loginPage.login('', '');

                await loginPage.verifyEmptyFieldErrors();

                await expect(page).toHaveURL(
                    /\/auth\/login(?:[/?#]|$)/
                );
            }

            // A8.4 - Invalid Email Format
            else if (scenario.type === 'invalid-email') {

                const password = process.env.TOOLSHOP_PASSWORD;

                expect(
                    password,
                    'TOOLSHOP_PASSWORD must be configured in .env'
                ).toBeTruthy();

                await loginPage.login(
                    'invalid-email-format',
                    password
                );

                await loginPage.verifyInvalidEmailFormat();

                await expect(page).toHaveURL(
                    /\/auth\/login(?:[/?#]|$)/
                );
            }
        });
    }
});

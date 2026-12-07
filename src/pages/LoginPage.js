
const { expect } = require('@playwright/test');

class LoginPage {
    constructor(page) {
        this.page = page;

        // Login form locators
        this.emailInput = page.getByTestId('email');
        this.passwordInput = page.getByTestId('password');
        this.loginButton = page.getByTestId('login-submit');

        // Authenticated user menu
        this.navMenu = page.getByTestId('nav-menu');

        // Required field validation messages
        this.emailRequiredError = page.getByText(
            'Email is required',
            { exact: true }
        );

        this.passwordRequiredError = page.getByText(
            'Password is required',
            { exact: true }
        );

        // Invalid credentials message
        this.loginError = page.getByText(
            /invalid email or password/i
        );
    }

    // Navigate to login page
    async navigate() {
        await this.page.goto('/auth/login');
    }

    // Enter credentials and submit
    async login(email, password) {
        await this.emailInput.fill(email);
        await this.passwordInput.fill(password);
        await this.loginButton.click();
    }

    // Verify successful login
    async verifySuccessfulLogin() {
        await expect(this.page).not.toHaveURL(
            /\/auth\/login(?:[/?#]|$)/,
            { timeout: 15000 }
        );
    }

    // Verify authenticated user
    async verifyAuthenticatedUser(userName) {

        // First verify successful login navigation
        await this.verifySuccessfulLogin();

        // Verify authenticated user menu is visible
        await expect(this.navMenu).toBeVisible({
            timeout: 15000
        });

        // Verify logged-in customer name
        await expect(this.navMenu).toContainText(userName);
    }

    // Verify invalid credentials
    async verifyInvalidCredentials() {
        await expect(this.loginError).toBeVisible();
    }

    // Verify empty email and password fields
    async verifyEmptyFieldErrors() {
        await expect(this.emailRequiredError).toBeVisible();
        await expect(this.passwordRequiredError).toBeVisible();
    }

    // Verify invalid email format
    async verifyInvalidEmailFormat() {
        await expect.poll(
            () => this.emailInput.evaluate(
                input => input.validity.typeMismatch
            )
        ).toBe(true);
    }
}

module.exports = { LoginPage };


const { expect } = require('@playwright/test');

class LoginPage {
    constructor(page) {
        this.page = page;

        this.emailInput = page.getByTestId('email');
        this.passwordInput = page.getByTestId('password');
        this.loginButton = page.getByTestId('login-submit');

        this.navMenu = page.getByTestId('nav-menu');
    }

    async navigate() {
        await this.page.goto('/auth/login');
    }

    async login(email, password) {
        await this.emailInput.fill(email);
        await this.passwordInput.fill(password);
        await this.loginButton.click();
    }

    async verifySuccessfulLogin() {
        await expect(this.page).not.toHaveURL(
            /\/auth\/login(?:[/?#]|$)/
        );
    }

    async verifyAuthenticatedUser(userName) {
        await expect(this.navMenu).toBeVisible();

        await expect(this.navMenu).toContainText(userName);
    }
}

module.exports = { LoginPage };

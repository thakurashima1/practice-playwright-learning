
const { test, expect } = require('@playwright/test');

test('B1 - Verify Conduit login page loads successfully', async ({ page }) => {

    await page.goto('/login');

    await expect(page).toHaveURL(/login/);

    await expect(
        page.getByRole('heading', { name: /sign in/i })
    ).toBeVisible();

});

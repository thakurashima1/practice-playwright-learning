
const { test, expect } = require('@playwright/test');

test('B3 - Edit and delete an article, and verify it is removed', async ({ page }) => {

    test.setTimeout(120000);

    // Environment variables
    const email = process.env.CONDUIT_TEST_EMAIL;
    const password = process.env.CONDUIT_TEST_PASSWORD;
    const username = process.env.CONDUIT_TEST_USERNAME;
    const baseURL = process.env.CONDUIT_BASE_URL;

    if (!email || !password || !username || !baseURL) {
        throw new Error('Conduit environment variables are missing from .env');
    }

    // Test data
    const articleTitle = `B3 Original Article ${Date.now()}`;
    const updatedTitle = `B3 Updated Article ${Date.now()}`;

    const articleDescription = 'Original article description for B3 testing';
    const updatedDescription = 'Updated article description for B3 testing';


    // STEP 1: Login
    await page.goto(baseURL);

    await page.getByRole('link', { name: /sign in/i }).click();

    await page.getByPlaceholder('Email').fill(email);
    await page.getByPlaceholder('Password').fill(password);

    await page.getByRole('button', { name: /sign in/i }).click();

    await expect(
        page.getByText(username, { exact: true }).first()
    ).toBeVisible();

    console.log('Step 1 Passed: User logged in');


    // STEP 2: Create original article
    await page.getByRole('link', { name: /new article/i }).click();

    await page.getByPlaceholder('Article Title').fill(articleTitle);

    await page.getByPlaceholder("What's this article about?")
        .fill('B3 Playwright Testing');

    await page.getByPlaceholder('Write your article (in markdown)')
        .fill(articleDescription);

    await page.getByRole('button', {
        name: /publish article/i
    }).click();

    await expect(
        page.getByRole('heading', { name: articleTitle })
    ).toBeVisible();

    console.log('Step 2 Passed: Original article created');


    // STEP 3: Open user profile
    await page.getByText(username, { exact: true }).first().click();

    await expect(
        page.getByText(articleTitle, { exact: true })
    ).toBeVisible();

    console.log('Step 3 Passed: User profile opened');


    // STEP 4: Open created article
    await page.getByText(articleTitle, { exact: true }).click();

    await expect(
        page.getByRole('heading', { name: articleTitle })
    ).toBeVisible();

    console.log('Step 4 Passed: Created article opened');


    // STEP 5: Click Edit Article
    const editArticle = page.getByRole('link', {
        name: /edit article/i
    }).first();

    await expect(editArticle).toBeVisible();

    await editArticle.click();

    await expect(page).toHaveURL(/\/editor\//);

    console.log('Step 5 Passed: Edit Article page opened');


    // STEP 6: Update article details
    await page.getByPlaceholder('Article Title').fill(updatedTitle);

    await page.getByPlaceholder('Write your article (in markdown)')
        .fill(updatedDescription);

    await page.getByRole('button', {
        name: /publish article/i
    }).click();

    await expect(
        page.getByRole('heading', { name: updatedTitle })
    ).toBeVisible();

    console.log('Step 6 Passed: Article updated successfully');


    // STEP 7: Verify updated article details
    await expect(
        page.getByText(updatedDescription, { exact: true })
    ).toBeVisible();

    console.log('Step 7 Passed: Updated article details verified');


    // STEP 8: Navigate to user profile
    await page.getByText(username, { exact: true }).first().click();

    await expect(
        page.getByText(updatedTitle, { exact: true })
    ).toBeVisible();

    console.log('Step 8 Passed: Updated article visible in profile');


    // STEP 9: Open updated article
    await page.getByText(updatedTitle, { exact: true }).click();

    await expect(
        page.getByRole('heading', { name: updatedTitle })
    ).toBeVisible();

    console.log('Step 9 Passed: Updated article opened');


    // STEP 10: Delete article
    // Two Delete Article buttons exist.
    // Select the first matching button.

    const deleteArticle = page.getByRole('button', {
        name: /delete article/i
    }).first();

    await expect(deleteArticle).toBeVisible();

    // Handle confirmation dialog if displayed
    page.once('dialog', async dialog => {
        await dialog.accept();
    });

    await deleteArticle.click();

    console.log('Step 10 Passed: Delete Article clicked');


    // STEP 11: Verify article deletion
    await expect(page).not.toHaveURL(/\/article\//);

    // Open user profile
    await page.getByText(username, { exact: true }).first().click();

    // Verify deleted article is not available
    await expect(
        page.getByText(updatedTitle, { exact: true })
    ).toHaveCount(0);

    console.log('Step 11 Passed: Deleted article is no longer visible');

    console.log('B3 TEST PASSED: Edit, update and delete verified');

});

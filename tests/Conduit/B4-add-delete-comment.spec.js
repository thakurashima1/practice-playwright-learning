
const { test, expect } = require('@playwright/test');
const { randomUUID } = require('crypto');

test.setTimeout(120000);

test('B4 - Add and delete a comment on an existing article', async ({ page }) => {

    const baseURL = process.env.CONDUIT_BASE_URL;
    const email = process.env.CONDUIT_TEST_EMAIL;
    const password = process.env.CONDUIT_TEST_PASSWORD;
    const username = process.env.CONDUIT_TEST_USERNAME;

    const commentText = `Playwright B4 test comment ${randomUUID()}`;

    // Step 1: Login to the application
    await page.goto(baseURL);

    await page.getByRole('link', { name: /sign in/i }).click();

    await page.getByPlaceholder('Email').fill(email);
    await page.getByPlaceholder('Password').fill(password);

    await page.getByRole('button', { name: 'Sign in' }).click();

    await expect(
        page.getByText(username, { exact: true }).first()
    ).toBeVisible();

    console.log('Step 1 Passed: User logged in successfully');


    // Step 2: Navigate to the user profile
    await page.getByText(username, { exact: true }).first().click();

    await expect(page).toHaveURL(new RegExp(`/profile/${username}`));

    console.log('Step 2 Passed: User profile opened');


    // Step 3: Open an already-created article
    const articleLink = page.locator('a.preview-link').first();

    await expect(articleLink).toBeVisible();

    await articleLink.click();

    await expect(page).toHaveURL(/\/article\//);

    console.log('Step 3 Passed: Existing article opened');


    // Step 4: Verify the comment section is visible
    const commentTextbox = page.getByPlaceholder('Write a comment...');

    const postCommentButton = page.getByRole('button', {
        name: 'Post Comment'
    });

    await expect(commentTextbox).toBeVisible();
    await expect(postCommentButton).toBeVisible();

    console.log('Step 4 Passed: Comment section is visible');


    // Step 5: Enter a comment
    await commentTextbox.fill(commentText);

    await expect(commentTextbox).toHaveValue(commentText);

    console.log('Step 5 Passed: Comment entered successfully');


    // Step 6: Click Post Comment
    await postCommentButton.click();

    console.log('Step 6 Passed: Post Comment button clicked');


    // Step 7: Verify the comment is displayed
    const addedComment = page.getByText(commentText, {
        exact: true
    });

    await expect(addedComment).toBeVisible();

    console.log('Step 7 Passed: Comment successfully added and displayed');


    // Step 8: Delete the newly added comment
    const commentCard = page.locator('.card').filter({
        has: addedComment
    });

    const deleteCommentButton = commentCard.locator('.mod-options');

    await expect(deleteCommentButton).toBeVisible();

    await deleteCommentButton.click();

    console.log('Step 8 Passed: Delete icon clicked');


    // Step 9: Verify the comment is deleted
    await expect(addedComment).toHaveCount(0);

    console.log('Step 9 Passed: Comment successfully deleted');

    console.log('B4 TEST PASSED: Add and delete comment verified');

});

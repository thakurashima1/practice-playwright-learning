
const { test, expect } = require('@playwright/test');

test.setTimeout(120000);

test('B5 - Create article and verify Favorite and Unfavorite functionality', async ({ page }) => {

    const baseURL = process.env.CONDUIT_BASE_URL;
    const email = process.env.CONDUIT_TEST_EMAIL;
    const password = process.env.CONDUIT_TEST_PASSWORD;
    const username = process.env.CONDUIT_TEST_USERNAME;

    const uniqueArticleTitle = `B5-Favorite-Test-${Date.now()}`;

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


    // Step 2: Create a new article
    await page.getByRole('link', { name: /new article/i }).click();

    await expect(page).toHaveURL(/\/editor/);

    await page.getByPlaceholder('Article Title').fill(uniqueArticleTitle);

    await page.getByPlaceholder("What's this article about?").fill(
        'Testing Favorite and Unfavorite functionality.'
    );

    await page.getByPlaceholder('Write your article (in markdown)').fill(
        'This is a newly created article for B5 Favorite and Unfavorite testing.'
    );

    await page.getByPlaceholder('Enter tags').fill('playwright');

    await page.getByRole('button', { name: 'Publish Article' }).click();

    await expect(
        page.getByRole('heading', { name: uniqueArticleTitle })
    ).toBeVisible();

    console.log('Step 2 Passed: New article created successfully');


    // Step 3: Open My Profile
    await page.getByText(username, { exact: true }).first().click();

    await expect(page).toHaveURL(new RegExp(`/profile/${username}`));

    console.log('Step 3 Passed: User profile opened');


    // Step 4: Locate the newly created article under My Posts
    await page.getByRole('link', { name: 'My Posts' }).click();

    const myArticle = page.locator('.article-preview').filter({
        hasText: uniqueArticleTitle
    });

    await expect(myArticle).toHaveCount(1);

    const favoriteButton = myArticle.locator('button.btn').first();

    await expect(favoriteButton).toBeVisible();

    console.log('Step 4 Passed: New article and its Favorite button found in My Posts');


    // Step 5: Favorite the newly created article using the heart button
    await expect(favoriteButton).toHaveClass(/btn-outline-primary/);

    const initialFavoriteCount = Number(
        (await favoriteButton.innerText()).trim()
    );

    await favoriteButton.click();

    await expect(favoriteButton).toHaveClass(/btn-primary/);

    await expect.poll(async () => {
        return Number((await favoriteButton.innerText()).trim());
    }).toBe(initialFavoriteCount + 1);

    console.log('Step 5 Passed: Article favorited using the heart button');


    // Step 6: Open Favorited Posts
    await page.getByRole('link', { name: 'Favorited Posts' }).click();

    await expect(page).toHaveURL(/\/favorites/);

    console.log('Step 6 Passed: Favorited Posts opened');


    // Step 7: Verify newly created article is visible in Favorites
    const favoriteArticle = page.locator('.article-preview').filter({
        hasText: uniqueArticleTitle
    });

    await expect(favoriteArticle).toHaveCount(1);

    console.log('Step 7 Passed: New article is visible in Favorited Posts');


    // Step 8: Return to My Posts
    await page.getByText(username, { exact: true }).first().click();

    await expect(page).toHaveURL(new RegExp(`/profile/${username}`));

    await page.getByRole('link', { name: 'My Posts' }).click();

    const articleInMyPosts = page.locator('.article-preview').filter({
        hasText: uniqueArticleTitle
    });

    await expect(articleInMyPosts).toHaveCount(1);

    console.log('Step 8 Passed: Returned to My Posts and located the same article');


    // Step 9: Unfavorite the same article using the heart button
    const unfavoriteButton = articleInMyPosts.locator('button.btn').first();

    await expect(unfavoriteButton).toHaveClass(/btn-primary/);

    const countBeforeUnfavorite = Number(
        (await unfavoriteButton.innerText()).trim()
    );

    await unfavoriteButton.click();

    await expect(unfavoriteButton).toHaveClass(/btn-outline-primary/);

    await expect.poll(async () => {
        return Number((await unfavoriteButton.innerText()).trim());
    }).toBe(countBeforeUnfavorite - 1);

    console.log('Step 9 Passed: Article unfavorited using the heart button');


    // Step 10: Open Favorited Posts again
    await page.getByRole('link', { name: 'Favorited Posts' }).click();

    await expect(page).toHaveURL(/\/favorites/);

    console.log('Step 10 Passed: Favorited Posts reopened');


    // Step 11: Verify article is removed from Favorites
    await expect(
        page.locator('.article-preview').filter({
            hasText: uniqueArticleTitle
        })
    ).toHaveCount(0);

    console.log('Step 11 Passed: Article removed from Favorited Posts');


    // Step 12: Verify article still exists in My Posts
    await page.getByText(username, { exact: true }).first().click();

    await expect(page).toHaveURL(new RegExp(`/profile/${username}`));

    await page.getByRole('link', { name: 'My Posts' }).click();

    await expect(
        page.locator('.article-preview').filter({
            hasText: uniqueArticleTitle
        })
    ).toHaveCount(1);

    console.log('Step 12 Passed: Article still exists in My Posts');

    console.log('B5 TEST PASSED: Article creation, Favorite and Unfavorite functionality verified');

});

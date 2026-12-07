
const { test, expect } = require('@playwright/test');

test.setTimeout(120000);

test('B6 - Follow another user using two browser contexts', async ({ browser }) => {

    const baseURL = process.env.CONDUIT_BASE_URL;

    // User A credentials from .env
    const userAEmail = process.env.CONDUIT_TEST_EMAIL;
    const userAPassword = process.env.CONDUIT_TEST_PASSWORD;
    const userAUsername = process.env.CONDUIT_TEST_USERNAME;

    // User B credentials
    const userBEmail = 'ashimaqa@yopmail.com';
    const userBPassword = 'Mind@123';
    const userBUsername = 'ashimaqa';

    // Create two independent browser contexts
    const contextA = await browser.newContext();
    const contextB = await browser.newContext();

    const pageA = await contextA.newPage();
    const pageB = await contextB.newPage();

    try {

        // Step 1: Login User A
        await pageA.goto(baseURL);

        await pageA.getByRole('link', { name: /sign in/i }).click();
        await pageA.getByPlaceholder('Email').fill(userAEmail);
        await pageA.getByPlaceholder('Password').fill(userAPassword);
        await pageA.getByRole('button', { name: 'Sign in' }).click();

        await expect(
            pageA.getByText(userAUsername, { exact: true }).first()
        ).toBeVisible();

        console.log('Step 1 Passed: User A logged in successfully');


        // Step 2: Login User B
        await pageB.goto(baseURL);

        await pageB.getByRole('link', { name: /sign in/i }).click();
        await pageB.getByPlaceholder('Email').fill(userBEmail);
        await pageB.getByPlaceholder('Password').fill(userBPassword);
        await pageB.getByRole('button', { name: 'Sign in' }).click();

        await expect(
            pageB.getByText(userBUsername, { exact: true }).first()
        ).toBeVisible();

        console.log('Step 2 Passed: User B logged in successfully');


        // Step 3: User B creates an article
        await pageB.getByRole('link', { name: /new article/i }).click();

        const articleTitle = `B6 Follow Test ${Date.now()}`;

        await pageB.getByPlaceholder('Article Title').fill(articleTitle);

        await pageB.getByPlaceholder(
            "What's this article about?"
        ).fill('Article created for B6 follow testing');

        await pageB.getByPlaceholder(
            'Write your article (in markdown)'
        ).fill('This article is created to test the follow and unfollow functionality.');

        await pageB.getByRole(
            'button',
            { name: /publish article/i }
        ).click();

        await expect(
            pageB.getByRole('heading', { name: articleTitle })
        ).toBeVisible();

        console.log('Step 3 Passed: User B created an article');


        // Step 4: Capture User B's article URL
        const articleURL = pageB.url();

        console.log('User B article URL:', articleURL);
        console.log('Step 4 Passed: User B article URL captured');


        // Step 5: User A opens User B's article
        await pageA.goto(articleURL);

        await expect(
            pageA.getByRole('heading', { name: articleTitle })
        ).toBeVisible();

        console.log('Step 5 Passed: User A opened User B article');


        // Step 6: Verify Follow button
        const followButton = pageA.getByRole(
            'button',
            { name: new RegExp(`Follow ${userBUsername}`, 'i') }
        ).first();

        await expect(followButton).toBeVisible();

        console.log('Step 6 Passed: Follow button is visible');


        // Step 7: User A follows User B
        await followButton.click();

        const unfollowButton = pageA.getByRole(
            'button',
            { name: new RegExp(`Unfollow ${userBUsername}`, 'i') }
        ).first();

        await expect(unfollowButton).toBeVisible();

        console.log('Step 7 Passed: User A successfully followed User B');


        // Step 8: User A unfollows User B
        await unfollowButton.click();

        const followButtonAgain = pageA.getByRole(
            'button',
            { name: new RegExp(`Follow ${userBUsername}`, 'i') }
        ).first();

        await expect(followButtonAgain).toBeVisible();

        console.log('Step 8 Passed: User A successfully unfollowed User B');


        console.log(
            'B6 TEST PASSED: Follow and Unfollow functionality verified using two browser contexts'
        );

    } finally {

        await contextA.close();
        await contextB.close();

    }

});

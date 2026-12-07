
const { test, expect } = require('@playwright/test');
const ConduitAPI = require('../../src/API/conduit/conduit-Api');
const { randomUUID } = require('node:crypto');

test('B2 - Create article through UI and verify through API', async ({ request, page }) => {

    const conduitAPI = new ConduitAPI(request);

    // TEST DATA
    const email = process.env.CONDUIT_TEST_EMAIL;
    const username = process.env.CONDUIT_TEST_USERNAME;
    const password = process.env.CONDUIT_TEST_PASSWORD;

    const uniqueId = randomUUID().replace(/-/g, '').slice(0, 10);

    const articleData = {
        title: `Playwright UI Article ${uniqueId}`,
        description: 'Testing article creation through UI',
        body: 'This article was created through the Conduit UI and verified through the API using Playwright.',
        tagList: ['playwright', 'ui', 'automation']
    };

    expect(email, 'CONDUIT_TEST_EMAIL is missing from .env').toBeTruthy();
    expect(username, 'CONDUIT_TEST_USERNAME is missing from .env').toBeTruthy();
    expect(password, 'CONDUIT_TEST_PASSWORD is missing from .env').toBeTruthy();

    // STEP 1: LOGIN THROUGH UI
    await page.goto('/login');

    await page.getByPlaceholder('Email').fill(email);
    await page.getByPlaceholder('Password').fill(password);

    await page.getByRole('button', { name: /sign in/i }).click();

    await expect(
        page.getByRole('link', { name: username, exact: true }).first()
    ).toBeVisible();

    console.log('Step 1 Passed: User logged in through UI');

    // STEP 2: OPEN NEW ARTICLE PAGE
    await page.getByRole('link', { name: 'New Article' }).click();

    await expect(page).toHaveURL(/\/editor/);

    console.log('Step 2 Passed: New Article page opened');

    // STEP 3: FILL ARTICLE DETAILS
    await page.getByPlaceholder('Article Title').fill(articleData.title);

    await page.getByPlaceholder("What's this article about?")
        .fill(articleData.description);

    await page.getByPlaceholder('Write your article (in markdown)')
        .fill(articleData.body);

    const tagInput = page.getByPlaceholder('Enter tags');
    
    for (const tag of articleData.tagList) {
        await tagInput.fill(tag);
        await tagInput.press('Enter');
    }

    console.log('Step 3 Passed: Article details entered');

    // STEP 4: PUBLISH ARTICLE
    await page.getByRole('button', { name: 'Publish Article' }).click();

    await expect(page).toHaveURL(/\/article\/.+/, {
        timeout: 15000
    });

    const articleUrl = page.url();
    const articleSlug = decodeURIComponent(
        articleUrl.match(/\/article\/([^/?#]+)/)[1]
    );

    console.log('Step 4 Passed: Article published through UI');
    console.log('Article title:', articleData.title);
    console.log('Article slug:', articleSlug);

    // STEP 5: VERIFY ARTICLE THROUGH API
    const articleResponse = await conduitAPI.getArticleBySlug(articleSlug);

    expect(articleResponse.status()).toBe(200);

    const responseBody = await articleResponse.json();
    const createdArticle = responseBody.article;

    expect(createdArticle.title).toBe(articleData.title);
    expect(createdArticle.description).toBe(articleData.description);
    expect(createdArticle.body).toBe(articleData.body);
    expect(createdArticle.author.username).toBe(username);
    expect(createdArticle.slug).toBe(articleSlug);

    console.log('Step 5 Passed: Article verified successfully through API');

    console.log('B2 Completed Successfully');
});

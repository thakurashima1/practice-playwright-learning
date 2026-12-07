
const { test, expect } = require('@playwright/test');
const ConduitAPI = require('../../src/API/conduit/conduit-Api');
const { randomUUID } = require('node:crypto');

test('B1 - Create user and article through API, then verify through UI', async ({ request, page }) => {

    const conduitAPI = new ConduitAPI(request);

    // --------------------------------------------------
    // TEST DATA
    // --------------------------------------------------

    const uniqueId = randomUUID().replace(/-/g, '').slice(0, 10);

    const username = `qa_${uniqueId}`;
    const email = `conduit_${uniqueId}@yopmail.com`;
    const password = process.env.CONDUIT_TEST_PASSWORD;

    const articleData = {
        title: `Playwright API Article ${uniqueId}`,
        description: 'Testing article creation through API',
        body: 'This article was created through the Conduit API and verified through the UI using Playwright.',
        tagList: ['playwright', 'api', 'automation']
    };

    expect(password, 'CONDUIT_TEST_PASSWORD is missing from .env')
        .toBeTruthy();


    // --------------------------------------------------
    // STEP 1: REGISTER A NEW USER THROUGH API
    // --------------------------------------------------

    const registerResponse = await conduitAPI.registerUser(
        username,
        email,
        password
    );

    expect(registerResponse.status()).toBe(201);

    const registerBody = await registerResponse.json();

    expect(registerBody.user).toBeDefined();
    expect(registerBody.user.username).toBe(username);
    expect(registerBody.user.email).toBe(email);
    expect(registerBody.user.token).toBeTruthy();

    const token = registerBody.user.token;

    console.log('Step 1 Passed: User registered through API');
    console.log('Registered username:', username);
    console.log('Registered email:', email);


    // --------------------------------------------------
    // STEP 2: CREATE AN ARTICLE THROUGH API
    // --------------------------------------------------

    const articleResponse = await conduitAPI.createArticle(
        token,
        articleData
    );

    expect(articleResponse.status()).toBe(201);

    const articleResponseBody = await articleResponse.json();

    expect(articleResponseBody.article).toBeDefined();
    expect(articleResponseBody.article.title).toBe(articleData.title);
    expect(articleResponseBody.article.description).toBe(articleData.description);
    expect(articleResponseBody.article.body).toBe(articleData.body);
    expect(articleResponseBody.article.author.username).toBe(username);

    const articleSlug = articleResponseBody.article.slug;

    expect(articleSlug).toBeTruthy();

    console.log('Step 2 Passed: Article created through API');
    console.log('Article title:', articleData.title);
    console.log('Article slug:', articleSlug);


    // --------------------------------------------------
    // STEP 2.1: VERIFY ARTICLE USING ITS SLUG
    // --------------------------------------------------

    const singleArticleResponse =
        await conduitAPI.getArticleBySlug(articleSlug);

    expect(singleArticleResponse.status()).toBe(200);

    const singleArticleBody = await singleArticleResponse.json();

    expect(singleArticleBody.article.title).toBe(articleData.title);
    expect(singleArticleBody.article.description).toBe(articleData.description);
    expect(singleArticleBody.article.body).toBe(articleData.body);
    expect(singleArticleBody.article.author.username).toBe(username);

    console.log('Step 2.1 Passed: Article retrieved successfully using slug');


    // --------------------------------------------------
    // STEP 3: LOG IN THROUGH UI
    // --------------------------------------------------

    await page.goto('/login');

    await page.getByPlaceholder('Email').fill(email);

    await page.getByPlaceholder('Password').fill(password);

    await page.getByRole('button', {
        name: /sign in/i
    }).click();

    await expect(
        page.getByRole('link', {
            name: username,
            exact: true
        }).first()
    ).toBeVisible();

    console.log('Step 3 Passed: User logged in through UI');


    // --------------------------------------------------
    // STEP 4: NAVIGATE TO USER PROFILE
    // --------------------------------------------------

    const profileLink = page.getByRole('navigation').getByRole('link', {
        name: username,
        exact: true
    });

    await expect(profileLink).toBeVisible();

    await profileLink.click();

    await expect(page).toHaveURL(
        new RegExp(`/profile/${username}$`)
    );

    console.log('Step 4 Passed: User profile opened');


    // --------------------------------------------------
    // STEP 5: VERIFY ARTICLE IN USER PROFILE
    // --------------------------------------------------

    const createdArticleTitle = page.getByText(
        articleData.title,
        { exact: true }
    );

    // Verify article title is visible in My Posts
    await expect(createdArticleTitle).toBeVisible({
        timeout: 15000
    });

    // Verify article description in profile
    await expect(
        page.getByText(articleData.description, {
            exact: true
        })
    ).toBeVisible();

    console.log('Step 5 Passed: Article title and description visible in profile');


    // --------------------------------------------------
    // STEP 6: OPEN ARTICLE AND VERIFY DETAILS
    // --------------------------------------------------

    // Click the created article
    await createdArticleTitle.click();

    // Verify article details URL
    await expect(page).toHaveURL(
        new RegExp(`/article/${articleSlug}$`)
    );

    // Verify article heading
    await expect(
        page.getByRole('heading', {
            name: articleData.title,
            exact: true
        })
    ).toBeVisible();

    // Verify article body
    await expect(
        page.getByText(articleData.body, {
            exact: true
        })
    ).toBeVisible();

    // Verify article author using the author class
    const articleAuthor = page.locator('a.author').filter({
        hasText: username
    }).first();

    await expect(articleAuthor).toBeVisible();

    await expect(articleAuthor).toHaveAttribute(
        'href',
        `/profile/${username}`
    );

    console.log('Step 6 Passed: Article title, body and author verified successfully');

});

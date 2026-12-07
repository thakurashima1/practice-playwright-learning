
const API_BASE_URL = 'https://conduit-api.bondaracademy.com/api';

class ConduitAPI {

    constructor(request) {
        this.request = request;
    }

    // STEP 1: Register a new user
    async registerUser(username, email, password) {

        const response = await this.request.post(
            `${API_BASE_URL}/users`,
            {
                data: {
                    user: {
                        username,
                        email,
                        password
                    }
                }
            }
        );

        return response;
    }

    // STEP 2: Create an article using authentication token
    async createArticle(token, articleData) {

        const response = await this.request.post(
            `${API_BASE_URL}/articles`,
            {
                headers: {
                    Authorization: `Token ${token}`
                },
                data: {
                    article: {
                        title: articleData.title,
                        description: articleData.description,
                        body: articleData.body,
                        tagList: articleData.tagList
                    }
                }
            }
        );

        return response;
    }

    // STEP 2.1: Get a specific article using its slug
    async getArticleBySlug(slug) {

        const response = await this.request.get(
            `${API_BASE_URL}/articles/${encodeURIComponent(slug)}`
        );

        return response;
    }

}

module.exports = ConduitAPI;

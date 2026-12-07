
async function getProducts(request, page = 1) {
    const response = await request.get(`/products?page=${page}`);

    return response;
}

module.exports = {
    getProducts
};

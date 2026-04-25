const { callFn } = require('../utils/request');

function searchProducts(params = {}) {
  return callFn('search', params);
}

function getProductDetail(productId) {
  return callFn('search', { productId });
}

module.exports = {
  searchProducts,
  getProductDetail
};

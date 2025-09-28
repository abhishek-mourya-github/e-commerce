// utils/productService.js
const axios = require('axios');

const getProductById = async (productId) => {
  try {
    const response = await axios.get(`${process.env.PRODUCT_SERVICE_URL}/api/products/${productId}`);
    return response.data?.product;
  } catch (err) {
    throw new Error("Failed to fetch product details from Product Service");
  }
};

module.exports = { getProductById };
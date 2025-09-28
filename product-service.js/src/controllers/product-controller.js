const logger = require('../utils/logger');
const Product = require('../models/Product');
const validateCreatePost = require('../utils/validation');
const uploadImages = require("../utils/uploadImage");

// Create Product
const createProduct = async (req, res) => {
 try {
  
  const userId = req.user.userId;

  // Upload images to Cloudinary
  const images = await uploadImages(req.files);

  // Add required fields BEFORE validation
  const productData = { 
    ...req.body, 
    images, 
    userId,
  };

  // Validate input
  const { error } = validateCreatePost(productData);
  if (error) {
    return res.status(400).json({ 
      message: error.details[0].message 
    });
  }

  // Save to Database
  const product = new Product(productData);
  await product.save();

  res.status(201).json({ 
    success: true, 
    product,
  });

} catch (err) {
    logger.error(`Error occured while creating the product: ${err.message}`, {
      stack: err.stack,
    });
    res.status(500).json({
      success: false,
      message: "Error occured while creating the product",
    });
  }
};

// Get list of all products (own products)
const ownAllProducts = async (req, res, next) => {
  logger.info("Get list of own products endpoint hits...");
  try {
    const userId = req.user.userId;
    console.log("User ID:", userId);


    const products = await Product.find({ userId });
    console.log("Fetched Products:", products);

    if (!products || products.length === 0) {
      logger.warn("No products found for this user");
      return res.status(404).json({
        success: false,
        message: "No products found for this user",
      });
    }

    res.status(200).json({
      success: true,
      message: "Own products fetched successfully",
      products,
    });

  } catch (err) {
    logger.error(
      `Error occurred while fetching own products: ${err.message}`,
      { stack: err.stack }
    );
    res.status(500).json({
      success: false,
      message: "Internal server error while fetching own products",
    });
  }
};

// Get list of all products (admin only)
const allProductsByAdmin = async (req, res) => {
  logger.info("List of all products available by admin endpoint hits...");
  try {
    
    const products = await Product.find();
    if(!products || products.length == 0){
      logger.warn("No products found");
      return res.status(400).json({
        success : false,
        message : "No products found"
      })
    }

    res.status(200).json({
      success : true,
      message : "List of all products fetched successfully",
      products
    })

  } catch (err) {
     logger.error(
      `Error occurred while fetching own products: ${err.message}`,
      { stack: err.stack }
    );
    res.status(500).json({
      success: false,
      message: "Internal server error while fetching own products",
    });
  }
}

// Delete the product (admin or that owner only)
const deleteProduct = async(req, res) => {
  logger.info('Product deletion endpoint hits...');
   
  const id  = req.params.id;

  try {
    const product = await Product.findById(id);
    if(!product){
      logger.warn("No products fount on this id");
      return res.status(404).json({
        success : false,
        message : "No products fount on this id"
      })
    }

    // Check if the requester is the owner or admin
    const userId = req.user.userId;
    const userRole = req.user.role;


    if (product.userId.toString() !== userId && userRole !== 'admin') {
      logger.warn('Unauthorized deletion attempt');
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this product',
      });
    }

    await product.deleteOne(); 

    res.status(200).json({
      success : true,
      message : "Product deleted successfully"
    })

  } catch (err) {
      logger.error(`Error occurred while fetching own products: ${err.message}`,
      { stack: err.stack }
    );
    res.status(500).json({
      success: false,
      message: "Internal server error while deleting product",
    });
  }
}

// Search the product 
const searchProduct = async (req, res) => {
  logger.info("Searching the product endpoint hits...");
  try {
    const { name, category, brand } = req.query;

    const query = {};
    if (name) {
      query.name = { $regex: name, $options: "i" }; // case-insensitive
    }
    if (category) {
      query.category = { $regex: category, $options: "i" };
    }
    if (brand) {
      query.brand = { $regex: brand, $options: "i" };
    }

    const productAccording = await Product.find(query);

    if (!productAccording || productAccording.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Product with this search not available",
      });
    }

    res.status(200).json({
      success: true,
      data: productAccording,
    });
  } catch (err) {
    logger.error(
      `Something went wrong while searching the product: ${err.message}`,
      { stack: err.stack }
    );
    res.status(500).json({
      success: false,
      message: "Something went wrong while searching the product",
    });
  }
};

module.exports = { createProduct, ownAllProducts, allProductsByAdmin, deleteProduct, searchProduct };
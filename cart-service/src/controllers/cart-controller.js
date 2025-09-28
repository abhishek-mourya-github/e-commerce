const Cart = require('../models/Cart');
const logger = require('../utils/logger');

// Get current user's cart
const getCurrentUsercart = async(req, res) => {
    logger.info("Get current user' cart endpoint hits...");
    try {
        
        const userId = req.user.userId;

        const cart = await Cart.findOne({ userId }).populate();

        if (!cart) {
        return res.status(200).json({
          success: true,
          message: "Cart is empty",
          cart: {
            items: [],
            totalPrice: 0,
        },
      });
    }

        res.status(200).json({
            success: true,
            message: "Cart fetched successfully",
            cart,
        });

    } catch (err) {
        logger.error(`Registration error occurred: ${err.message}`, { stack: err.stack});
        res.status(500).json({
        success: false,
        message: "Internal server error",
    });
    }
}

// Add items in the cart
const addItemInCart = async(req, res) => {
    logger.info("Adding item in the cart endpoint hits...");
    try {
        
        const userId = req.user.userId;
        const { productId, quantity} = req.body;

        if(!productId || !quantity || quantity < 1){
           logger.warn("ProductId and Quantity is required");
           return res.status(400).json({
            success : false,
            message : "ProductId and Quantity is required"
           })
        }

        let cart = await Cart.findOne({ userId });

        if (!cart) {
         cart = new Cart({
         userId,
         items: [{ productId, quantity }],
      });
    } else {

      const index = cart.items.findIndex((item) => item.productId.toString() === productId);

      if (index > -1) {
        cart.items[index].quantity += quantity;
      } else {
        cart.items.push({ productId, quantity });
      }
    }

    await cart.save();

    res.status(200).json({
      success: true,
      message: "Product added to cart",
      cart,
    });

    } catch (err) {
        logger.error(`Error occured while adding items in the cart: ${err.message}`, { stack: err.stack});
        res.status(500).json({
        success: false,
        message: "Error occured while adding items in the cart",
    });
    }
}

// Update the product quantity
const updateProductQuantity = async (req, res) => {
  logger.info("Updating the product quantity endpoint hit...");

  try {
    const userId = req.user.userId;
    const { productId, quantity } = req.body;

    if (!productId || !quantity || quantity < 1) {
      logger.warn("ProductId and valid Quantity are required");
      return res.status(400).json({
        success: false,
        message: "ProductId and valid Quantity are required"
      });
    }

    // Fetch product details
    const product = await getProductById(productId).lean();
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    // Check stock
    if (product.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: "Insufficient stock"
      });
    }

    // Find or create cart
    let cart = await Cart.findOne({ userId });

    if (!cart) {
      cart = new Cart({
        userId,
        items: [{ productId, quantity }],
      });
    } else {
      const index = cart.items.findIndex(
        (item) => item.productId.toString() === productId
      );

      if (index > -1) {
        cart.items[index].quantity += quantity;
      } else {
        cart.items.push({ productId, quantity });
      }
    }

    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Product added/updated in cart",
      cart,
    });

  } catch (err) {
    logger.error(`Error updating product quantity in cart: ${err.message}`, {
      stack: err.stack
    });
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


// Delete product from cart
const deleteProductFromCart = async(req, res) => {
  logger.info("Deleting product from cart endpoint hits...");
  try {
    const userId = req.user.userId;



  } catch (err) {
     logger.error(`Error occured while deleting product from cart: ${err.message}`, { stack: err.stack});
        res.status(500).json({
        success: false,
        message: "Error occured while updating deleting product from cart",
    });
  }
}

module.exports = {getCurrentUsercart, addItemInCart, updateProductQuantity};
const express = require('express');
const { getCurrentUsercart, addItemInCart, updateProductQuantity } = require('../controllers/cart-controller');
const { authenticateRequest } = require('../middleware/authMiddleware');

const router = express.Router();

router.get("/", authenticateRequest, getCurrentUsercart)
router.post("/add", authenticateRequest, addItemInCart)
router.put("/update", authenticateRequest, updateProductQuantity)

module.exports = router;
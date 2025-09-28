const express = require("express");
const router = express.Router();
const upload = require("../middleware/multer");
const { createProduct, ownAllProducts, allProductsByAdmin, deleteProduct, searchProduct } = require("../controllers/product-controller");
const {authenticateRequest} = require('../middleware/authMiddleware');
const isAdmin = require('../middleware/isAdmin');

router.post("/", authenticateRequest, upload.array("images", 5), createProduct);
router.get("/myproducts", authenticateRequest, ownAllProducts);
router.get("/productlist", authenticateRequest, isAdmin(['admin']), allProductsByAdmin);
router.delete("/:id", authenticateRequest, deleteProduct);
router.get("/query", searchProduct);

module.exports = router;
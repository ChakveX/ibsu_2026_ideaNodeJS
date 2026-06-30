const express = require("express");
const {
  getAllProducts,
  getProductById,
  createProduct,
  updateProductSpecifications,
  searchProducts,
} = require("../controllers/productController");

const router = express.Router();

/**
 * @route  GET /api/products/search
 * @desc   Task 4 – Search products by title with pagination
 * @query  title, page, limit
 *
 * NOTE: This route must be declared BEFORE /:id to avoid Express
 *       treating "search" as an ObjectId.
 */
router.get("/search", searchProducts);

/**
 * @route  GET /api/products
 * @desc   Task 4 – Retrieve all products
 */
router.get("/", getAllProducts);

/**
 * @route  GET /api/products/:id
 * @desc   Task 4 – Retrieve a single product by id
 */
router.get("/:id", getProductById);

/**
 * @route  POST /api/products
 * @desc   Task 4 – Create / add a new product
 */
router.post("/", createProduct);

/**
 * @route  PATCH /api/products/:id/specifications
 * @desc   Task 4 – Update (merge) product specifications
 */
router.patch("/:id/specifications", updateProductSpecifications);

module.exports = router;

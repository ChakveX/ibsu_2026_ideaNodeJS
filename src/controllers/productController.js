const Product = require("../models/Product");

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/products
// Retrieve all products
// ─────────────────────────────────────────────────────────────────────────────
const getAllProducts = async (req, res, next) => {
  try {
    const products = await Product.find();
    res.status(200).json({ count: products.length, data: products });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/products/:id
// Retrieve a single product by MongoDB ObjectId
// ─────────────────────────────────────────────────────────────────────────────
const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.status(200).json({ data: product });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/products
// Add a new product
//
// Expected request body:
// {
//   "category":  "Electronics",
//   "title":     "Wireless Headphones",
//   "price":     49.99,
//   "warehouses": [
//     { "warehouseId": "WH-01", "location": "Tbilisi", "quantity": 120 }
//   ],
//   "specifications": { "color": "black", "weight": "250g", "bluetooth": "5.0" }
// }
// ─────────────────────────────────────────────────────────────────────────────
const createProduct = async (req, res, next) => {
  try {
    const { category, title, price, warehouses, specifications } = req.body;

    const product = await Product.create({
      category,
      title,
      price,
      warehouses: warehouses || [],
      specifications: specifications || {},
    });

    res.status(201).json({ message: "Product created", data: product });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// PATCH /api/products/:id/specifications
// Update ONLY the specifications field of a product
//
// Expected request body:
// {
//   "specifications": { "color": "white", "voltage": "220V" }
// }
// ─────────────────────────────────────────────────────────────────────────────
const updateProductSpecifications = async (req, res, next) => {
  try {
    const { specifications } = req.body;

    if (!specifications || typeof specifications !== "object") {
      return res
        .status(400)
        .json({ message: "specifications must be a non-null object" });
    }

    /*
     * Use $set with dot-notation expansion so we MERGE new keys
     * into the existing specifications instead of replacing the whole field.
     *
     * Example: existing = { color: "red" }, body = { weight: "1kg" }
     * Result  = { color: "red", weight: "1kg" }
     */
    const updateFields = {};
    for (const [key, value] of Object.entries(specifications)) {
      updateFields[`specifications.${key}`] = value;
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: updateFields },
      { new: true, runValidators: true }
    );

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res
      .status(200)
      .json({ message: "Specifications updated", data: product });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/products/search
// Search products with pagination and optional title filter
//
// Query params:
//  title  – partial / full title string (case-insensitive regex)
//  page   – page number (default 1)
//  limit  – records per page (default 10)
//
// Example: GET /api/products/search?title=headphone&page=1&limit=5
// ─────────────────────────────────────────────────────────────────────────────
const searchProducts = async (req, res, next) => {
  try {
    const { title, page = 1, limit = 10 } = req.query;

    // Build filter dynamically
    const filter = {};
    if (title) {
      // Case-insensitive partial match using a regular expression
      filter.title = { $regex: title, $options: "i" };
    }

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10))); // cap at 100
    const skip = (pageNum - 1) * limitNum;

    // Run count and find in parallel for performance
    const [total, products] = await Promise.all([
      Product.countDocuments(filter),
      Product.find(filter).skip(skip).limit(limitNum),
    ]);

    const totalPages = Math.ceil(total / limitNum);

    res.status(200).json({
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages,
        hasNextPage: pageNum < totalPages,
        hasPrevPage: pageNum > 1,
      },
      data: products,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProductSpecifications,
  searchProducts,
};

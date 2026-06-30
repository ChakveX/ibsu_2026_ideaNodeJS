const mongoose = require("mongoose");

/**
 * Product model (Task 4)
 *
 * Fields:
 *  - category      : product category string
 *  - title         : product name / title
 *  - price         : selling price
 *  - warehouses    : array of { warehouseId, location, quantity }
 *  - specifications: flexible key-value map for any product spec
 */

// ── Warehouse sub-document ────────────────────────────────────────────────────
const warehouseSchema = new mongoose.Schema(
  {
    warehouseId: {
      type: String,
      required: true,
      trim: true,
    },
    location: {
      type: String,
      trim: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
  },
  { _id: false } // no separate _id for sub-docs
);

// ── Product schema ────────────────────────────────────────────────────────────
const productSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      index: true, // needed for text search / pagination filter
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    warehouses: {
      type: [warehouseSchema],
      default: [],
    },
    /**
     * specifications – stores any set of key/value pairs.
     * Example: { color: "red", weight: "1.2kg", voltage: "220V" }
     * Using Mixed type gives full flexibility without a rigid schema.
     */
    specifications: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true, // createdAt, updatedAt
  }
);

// Full-text index on title for $text search
productSchema.index({ title: "text" });

module.exports = mongoose.model("Product", productSchema);

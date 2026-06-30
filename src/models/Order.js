const mongoose = require("mongoose");

/**
 * Order model
 * Fields: userId, status, total (Task 2)
 *         userId, items[], totalAmount, date (Task 3 aggregation)
 *
 * Both schemas are unified here for convenience.
 */
const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "processing", "shipped", "delivered", "cancelled"],
      default: "pending",
    },
    // Simple total (Task 2)
    total: {
      type: Number,
      default: 0,
    },
    // Rich items array (Task 3)
    items: [
      {
        productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
        name: { type: String },
        qty: { type: Number, default: 1 },
        price: { type: Number, default: 0 },
      },
    ],
    // totalAmount derived from items (Task 3)
    totalAmount: {
      type: Number,
      default: 0,
    },
    date: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Order", orderSchema);

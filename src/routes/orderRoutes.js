const express = require("express");
const {
  countOrdersByStatus,
  getTopSpenders,
} = require("../controllers/orderController");

const router = express.Router();

/**
 * @route  GET /api/orders/count-by-status
 * @desc   Task 2 – Count orders grouped by status
 */
router.get("/count-by-status", countOrdersByStatus);

/**
 * @route  GET /api/orders/top-spenders
 * @desc   Task 3 – Top 5 users by total spend (aggregation + $lookup)
 */
router.get("/top-spenders", getTopSpenders);

module.exports = router;

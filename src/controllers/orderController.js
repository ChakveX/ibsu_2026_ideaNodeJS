const Order = require("../models/Order");

// ─────────────────────────────────────────────────────────────────────────────
// Task 2 – Count orders grouped by status
// GET /api/orders/count-by-status
// ─────────────────────────────────────────────────────────────────────────────
/**
 * Aggregation pipeline:
 *  Stage 1 – $group  : group documents by the "status" field, count each group
 *  Stage 2 – $sort   : sort alphabetically by status name
 *
 * Equivalent MongoDB shell query:
 *   db.orders.aggregate([
 *     { $group: { _id: "$status", count: { $sum: 1 } } },
 *     { $sort:  { _id: 1 } }
 *   ])
 */
const countOrdersByStatus = async (req, res, next) => {
  try {
    const result = await Order.aggregate([
      {
        $group: {
          _id: "$status",      // group by the status field
          count: { $sum: 1 },  // count documents in each group
        },
      },
      {
        $sort: { _id: 1 }, // alphabetical order by status
      },
    ]);

    res.status(200).json({ data: result });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// Task 3 – Aggregate total spend per userId, return top 5 highest spenders
// GET /api/orders/top-spenders
// ─────────────────────────────────────────────────────────────────────────────
/**
 * Aggregation pipeline:
 *  Stage 1 – $group   : group by userId, sum their totalAmount
 *  Stage 2 – $sort    : descending by totalSpend
 *  Stage 3 – $limit   : keep only top 5
 *  Stage 4 – $lookup  : join with users collection to get name & email
 *  Stage 5 – $unwind  : flatten the joined user array to a single object
 *  Stage 6 – $project : shape the output fields
 *
 * Equivalent MongoDB shell query:
 *   db.orders.aggregate([
 *     { $group: { _id: "$userId", totalSpend: { $sum: "$totalAmount" } } },
 *     { $sort:  { totalSpend: -1 } },
 *     { $limit: 5 },
 *     { $lookup: { from: "users", localField: "_id",
 *                  foreignField: "_id", as: "user" } },
 *     { $unwind: "$user" },
 *     { $project: { userId: "$_id", name: "$user.name",
 *                   email: "$user.email", totalSpend: 1, _id: 0 } }
 *   ])
 */
const getTopSpenders = async (req, res, next) => {
  try {
    const result = await Order.aggregate([
      // Stage 1 – sum totalAmount per user
      {
        $group: {
          _id: "$userId",
          totalSpend: { $sum: "$totalAmount" },
        },
      },
      // Stage 2 – sort by highest spender first
      {
        $sort: { totalSpend: -1 },
      },
      // Stage 3 – only top 5
      {
        $limit: 5,
      },
      // Stage 4 – join user details from the users collection
      {
        $lookup: {
          from: "users",          // collection name (lowercase plural)
          localField: "_id",      // userId stored in orders
          foreignField: "_id",    // _id in users collection
          as: "user",
        },
      },
      // Stage 5 – unwind the user array (each userId has exactly one user)
      {
        $unwind: {
          path: "$user",
          preserveNullAndEmptyArrays: true, // keep even if user was deleted
        },
      },
      // Stage 6 – shape the final output
      {
        $project: {
          _id: 0,
          userId: "$_id",
          name: "$user.name",
          email: "$user.email",
          totalSpend: 1,
        },
      },
    ]);

    res.status(200).json({ count: result.length, data: result });
  } catch (error) {
    next(error);
  }
};

module.exports = { countOrdersByStatus, getTopSpenders };

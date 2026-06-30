const User = require("../models/User");

/**
 * Task 1 – Retrieve all documents from the users collection
 * where status is "active" and return only name and email fields.
 *
 * GET /api/users/active
 */
const getActiveUsers = async (req, res, next) => {
  try {
    /*
     * .find({ status: "active" })   → filter by status field
     * .select("name email -_id")    → project only name & email, suppress _id
     *
     * Equivalent MongoDB query:
     *   db.users.find({ status: "active" }, { name: 1, email: 1, _id: 0 })
     */
    const users = await User.find({ status: "active" }).select("name email -_id");

    res.status(200).json({
      count: users.length,
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getActiveUsers };

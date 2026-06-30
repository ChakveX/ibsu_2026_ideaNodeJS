const express = require("express");
const { getActiveUsers } = require("../controllers/userController");

const router = express.Router();

/**
 * @route  GET /api/users/active
 * @desc   Task 1 – Return name & email of all active users
 */
router.get("/active", getActiveUsers);

module.exports = router;

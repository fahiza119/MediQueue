const express = require("express");
const { getAnalytics, getUsers, createStaff, updateUser } = require("../controllers/adminController");
const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/authorizeRoles");

const router = express.Router();

// Only an authenticated admin can view hospital analytics
router.get("/analytics", protect, authorizeRoles("admin"), getAnalytics);

// Only admins may view all user accounts
router.get("/users", protect, authorizeRoles("admin"), getUsers);

// Only administrators can create staff accounts
router.post("/staff", protect, authorizeRoles("admin"), createStaff);

router.patch("/users/:id", protect, authorizeRoles("admin"), updateUser);

module.exports = router;
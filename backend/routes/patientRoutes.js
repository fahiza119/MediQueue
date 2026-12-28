const express = require("express");
const { getPatients } = require("../controllers/patientController");
const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/authorizeRoles");

const router = express.Router();

// Only authenticated admins and receptionists may list patients
router.get("/", protect, authorizeRoles("admin", "receptionist"), getPatients);

module.exports = router;
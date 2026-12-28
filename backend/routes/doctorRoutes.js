const express = require("express");

// Import the function that returns available doctors
const { listDoctors, createDoctor, updateDoctor,updateDoctorAvailability, updateDoctorStatus, getMyDoctorProfile, getStaffDoctors, getAllDoctors } = require("../controllers/doctorController");

// Check the login token, then the user's role
const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/authorizeRoles");

const router = express.Router();

// Let patients view doctors without logging in
router.get("/", listDoctors);

// Allow only logged-in admins to create, update doctor accounts
router.post("/", protect, authorizeRoles("admin"), createDoctor);
router.put("/:id", protect, authorizeRoles("admin"), updateDoctor);

// Let admins manage any doctor and doctors manage their own availability
router.patch("/:id/availability", protect, authorizeRoles("admin", "doctor"), updateDoctorAvailability);

// Let only admins activate or deactivate doctor profiles
router.patch("/:id/status", protect, authorizeRoles("admin"), updateDoctorStatus);

// Let doctors access their own profile
router.get("/me", protect, authorizeRoles("doctor"), getMyDoctorProfile);

// Allow receptionists and admins to view active doctors
router.get("/staff", protect, authorizeRoles("admin", "receptionist"), getStaffDoctors);

// Only admins can view every doctor profile
// router.get("/", listDoctors);
router.get("/all", protect, authorizeRoles("admin"), getAllDoctors);

module.exports = router;
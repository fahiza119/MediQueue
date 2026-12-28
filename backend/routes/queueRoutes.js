const express = require("express");
const { callNextPatient, completeConsultation, skipPatient, requeuePatient, updateTokenPriority, markPatientMissed } = require("../controllers/queueController");
const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/authorizeRoles");

const router = express.Router();

// Allow only authenticated staff to call the next patient
router.patch("/:id/call", protect, authorizeRoles("admin", "receptionist", "doctor"), callNextPatient);

// Allow staff to complete the current consultation
router.patch("/:id/complete", protect, authorizeRoles("admin", "receptionist", "doctor"), completeConsultation);

// Allow staff to skip the patient who was called
router.patch("/:id/skip", protect, authorizeRoles("admin", "receptionist", "doctor"), skipPatient);

// Allow staff to return a skipped patient to the waiting queue
router.patch("/:id/requeue", protect, authorizeRoles("admin", "receptionist", "doctor"),requeuePatient);

// Allow staff to reprioritize a waiting token
router.patch("/:id/priority", protect, authorizeRoles("admin", "receptionist", "doctor"), updateTokenPriority);

router.patch("/:id/missed", protect, authorizeRoles("admin", "receptionist", "doctor"),markPatientMissed);

module.exports = router;
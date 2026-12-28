const express = require("express");
const { createOnlineToken, createWalkInToken, trackWalkInToken, getMyTokens, cancelToken, getDoctorQueue, getDailyReceptionSummary } = require("../controllers/tokenController");
const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/authorizeRoles");

const router = express.Router();

// Let logged-in patients view only their own token history
router.get("/my", protect, authorizeRoles("patient"), getMyTokens);

// Allow staff to view queues; the controller limits doctors to their own
router.get("/queue/:doctorId", protect, authorizeRoles("admin", "receptionist", "doctor"), getDoctorQueue);

// Only logged-in patients can book online tokens
router.post("/", protect, authorizeRoles("patient"), createOnlineToken);

// Let receptionists and admins register walk-in patients
router.post("/walk-in", protect, authorizeRoles("admin", "receptionist"), createWalkInToken);

// A private tracking code gives read-only access to a walk-in token's queue status
router.get("/track/:trackingCode", trackWalkInToken);

// Let patients cancel their own tokens and staff help cancel tokens
router.patch("/:id/cancel", protect, authorizeRoles("patient", "admin", "receptionist", "doctor"),cancelToken);

// Only receptionists and admins can view the daily summary
router.get("/reception-summary", protect, authorizeRoles("admin", "receptionist"),getDailyReceptionSummary);

module.exports = router;
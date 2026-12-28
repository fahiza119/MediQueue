const Token = require("../models/Token");

// Call the next waiting patient in a doctor's queue
const callNextPatient = async (req, res) => {
  try {
    // Load the token, its doctor account, and patient details
    const token = await Token.findById(req.params.id)
      .populate({
        path: "doctorId",
        populate: { path: "userId", select: "name" }
      })
      .populate("patientId", "name phone");

    if (!token) {
      return res.status(404).json({ message: "Token not found" });
    }

    const doctor = token.doctorId;

    // A doctor may call patients only from their own queue
    if (
      req.user.role === "doctor" &&
      (!doctor?.userId || String(doctor.userId._id) !== String(req.user.id))
    ) {
      return res.status(403).json({ message: "You can manage only your own queue" });
    }

    // Only waiting tokens can be called
    if (token.status !== "waiting") {
      return res.status(409).json({ message: "This token is not waiting" });
    }

    // Keep only one patient in consultation for this doctor and date
    const currentConsultation = await Token.findOne({
      doctorId: doctor._id,
      appointmentDate: token.appointmentDate,
      status: "consulting"
    });

    if (currentConsultation) {
      return res.status(409).json({ message: "A patient is already consulting" });
    }

    // Find the next token, putting urgent cases before normal cases
    const waitingTokens = await Token.find({
      doctorId: doctor._id,
      appointmentDate: token.appointmentDate,
      status: "waiting"
    });

    waitingTokens.sort((a, b) => {
      if (a.priority !== b.priority) {
        return a.priority === "urgent" ? -1 : 1;
      }

      return a.sequenceNumber - b.sequenceNumber;
    });

    if (String(waitingTokens[0]?._id) !== String(token._id)) {
      return res.status(409).json({ message: "Call the next token in the queue" });
    }

    // Change the status and record who called the patient
    token.status = "consulting";
    token.activityHistory.push({
      action: "called",
      changedBy: req.user.id
    });
    await token.save();

    return res.status(200).json({
      message: "Patient called",
      token: {
        id: token._id,
        tokenNumber: token.tokenNumber,
        status: token.status,
        patient: token.patientId
      }
    });
  } catch (error) {
    // Treat malformed MongoDB IDs as request errors
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid token ID" });
    }

    console.error(error.message);
    return res.status(500).json({ message: "Unable to call patient" });
  }
};

// Mark the current consultation as completed
const completeConsultation = async (req, res) => {
  try {
    // Load the token and its doctor account for the ownership check
    const token = await Token.findById(req.params.id).populate({
      path: "doctorId",
      populate: { path: "userId", select: "name" }
    });

    if (!token) {
      return res.status(404).json({ message: "Token not found" });
    }

    const doctor = token.doctorId;

    // A doctor may complete tokens only in their own queue
    if (
      req.user.role === "doctor" &&
      (!doctor?.userId || String(doctor.userId._id) !== String(req.user.id))
    ) {
      return res.status(403).json({ message: "You can manage only your own queue" });
    }

    // Only a token in consultation can be completed
    if (token.status !== "consulting") {
      return res.status(409).json({
        message: "Only a consulting token can be completed"
      });
    }

    // Update the status and record who completed it
    token.status = "completed";
    token.activityHistory.push({
      action: "completed",
      changedBy: req.user.id
    });
    await token.save();

    return res.status(200).json({
      message: "Consultation completed",
      token: {
        id: token._id,
        tokenNumber: token.tokenNumber,
        status: token.status
      }
    });
  } catch (error) {
    // Treat malformed MongoDB IDs as request errors
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid token ID" });
    }

    console.error(error.message);
    return res.status(500).json({ message: "Unable to complete consultation" });
  }
};

// Skip the patient who is currently being called
const skipPatient = async (req, res) => {
  try {
    // Load the token and its doctor account for the ownership check
    const token = await Token.findById(req.params.id).populate({
      path: "doctorId",
      populate: { path: "userId", select: "name" }
    });

    if (!token) {
      return res.status(404).json({ message: "Token not found" });
    }

    const doctor = token.doctorId;

    // A doctor may manage tokens only in their own queue
    if (
      req.user.role === "doctor" &&
      (!doctor?.userId || String(doctor.userId._id) !== String(req.user.id))
    ) {
      return res.status(403).json({ message: "You can manage only your own queue" });
    }

    // Only the patient who was called can be skipped
    if (token.status !== "consulting") {
      return res.status(409).json({
        message: "Only a consulting token can be skipped"
      });
    }

    // Use an empty object when the request has no body
const reason =
  typeof req.body?.reason === "string" ? req.body.reason.trim() : "";

    // Record the new status and who skipped the patient
    token.status = "skipped";
    token.activityHistory.push({
      action: "skipped",
      changedBy: req.user.id,
      reason
    });
    await token.save();

    return res.status(200).json({
      message: "Patient skipped",
      token: {
        id: token._id,
        tokenNumber: token.tokenNumber,
        status: token.status
      }
    });
  } catch (error) {
    // Treat malformed MongoDB IDs as request errors
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid token ID" });
    }

    console.error(error.message);
    return res.status(500).json({ message: "Unable to skip patient" });
  }
};

// Return a skipped token to the waiting queue
const requeuePatient = async (req, res) => {
  try {
    // Load the token and doctor account for the ownership check
    const token = await Token.findById(req.params.id).populate({
      path: "doctorId",
      populate: { path: "userId", select: "name" }
    });

    if (!token) {
      return res.status(404).json({ message: "Token not found" });
    }

    const doctor = token.doctorId;

    // Doctors can manage tokens only in their own queue
    if (
      req.user.role === "doctor" &&
      (!doctor?.userId || String(doctor.userId._id) !== String(req.user.id))
    ) {
      return res.status(403).json({ message: "You can manage only your own queue" });
    }

    // Allow skipped or missed patients to return to the queue
      if (!["skipped", "missed"].includes(token.status)) {
        return res.status(409).json({
          message: "Only skipped or missed tokens can be requeued"
        });
      }

    // Accept an optional reason without failing when the request has no body
    const reason =
      typeof req.body?.reason === "string" ? req.body.reason.trim() : "";

    // Restore the token to waiting and record who requeued it
    token.status = "waiting";
    token.activityHistory.push({
      action: "requeued",
      changedBy: req.user.id,
      reason
    });
    await token.save();

    return res.status(200).json({
      message: "Patient requeued",
      token: {
        id: token._id,
        tokenNumber: token.tokenNumber,
        status: token.status,
        sequenceNumber: token.sequenceNumber
      }
    });
  } catch (error) {
    // Return a clear response if the supplied ID is malformed
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid token ID" });
    }

    console.error(error.message);
    return res.status(500).json({ message: "Unable to requeue patient" });
  }
};

// Change a waiting token's priority and record why
const updateTokenPriority = async (req, res) => {
  try {
    const { priority, reason } = req.body || {};

    // Accept only the priority values defined in the Token model
    if (!["normal", "urgent"].includes(priority)) {
      return res.status(400).json({
        message: "Priority must be normal or urgent"
      });
    }

    // An urgent case needs an explanation for the audit history
    if (priority === "urgent" && (typeof reason !== "string" || !reason.trim())) {
      return res.status(400).json({
        message: "A reason is required for urgent priority"
      });
    }

    // Load the token and doctor account for the ownership check
    const token = await Token.findById(req.params.id).populate({
      path: "doctorId",
      populate: { path: "userId", select: "name" }
    });

    if (!token) {
      return res.status(404).json({ message: "Token not found" });
    }

    const doctor = token.doctorId;

    // A doctor may update only tokens in their own queue
    if (
      req.user.role === "doctor" &&
      (!doctor?.userId || String(doctor.userId._id) !== String(req.user.id))
    ) {
      return res.status(403).json({
        message: "You can manage only your own queue"
      });
    }

    // Priority changes apply only while the token is waiting
    if (token.status !== "waiting") {
      return res.status(409).json({
        message: "Only a waiting token can be reprioritized"
      });
    }

    // Save the current priority and its reason
    const priorityReason = priority === "urgent" ? reason.trim() : "";
    token.priority = priority;
    token.priorityReason = priorityReason;
    token.activityHistory.push({
      action: "priority_updated",
      changedBy: req.user.id,
      reason: priorityReason
    });
    await token.save();

    return res.status(200).json({
      message: "Token priority updated",
      token: {
        id: token._id,
        tokenNumber: token.tokenNumber,
        priority: token.priority,
        priorityReason: token.priorityReason
      }
    });
  } catch (error) {
    // Treat malformed token IDs as request errors
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid token ID" });
    }

    console.error(error.message);
    return res.status(500).json({
      message: "Unable to update token priority"
    });
  }
};

// Mark a called patient as missed
const markPatientMissed = async (req, res) => {
  try {
    const token = await Token.findById(req.params.id).populate({
      path: "doctorId",
      populate: { path: "userId", select: "name" }
    });

    if (!token) {
      return res.status(404).json({ message: "Token not found" });
    }

    if (
      req.user.role === "doctor" &&
      (!token.doctorId?.userId ||
        String(token.doctorId.userId._id) !== String(req.user.id))
    ) {
      return res.status(403).json({
        message: "You can manage only your own queue"
      });
    }

    if (token.status !== "consulting") {
      return res.status(409).json({
        message: "Only a consulting token can be marked missed"
      });
    }

    token.status = "missed";
    token.activityHistory.push({
      action: "missed",
      changedBy: req.user.id
    });

    await token.save();

    return res.status(200).json({
      message: "Patient marked missed",
      token: {
        id: token._id,
        tokenNumber: token.tokenNumber,
        status: token.status
      }
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid token ID" });
    }

    return res.status(500).json({
      message: "Unable to mark patient missed"
    });
  }
};

module.exports = { callNextPatient, completeConsultation, skipPatient, requeuePatient, updateTokenPriority, markPatientMissed };
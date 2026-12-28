const mongoose = require("mongoose");

// Define the data saved for each booking token
const tokenSchema = new mongoose.Schema({
  // The label patients see, such as NEURO001
tokenNumber: { type: String, required: true },

// The number used internally for sorting and sequencing
sequenceNumber: { type: Number, required: true, min: 1 },

  // Link the token to its patient and doctor
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Doctor",
    required: true
  },

  bookingType: {
    type: String,
    enum: ["online", "walk-in"],
    required: true
  },
  appointmentDate: { type: Date, required: true },

    // Private lookup code for a walk-in patient to track their token
  trackingCode: {
    type: String,
    unique: true,
    sparse: true, // Existing and online tokens may not have a code
    select: false // Hide it from ordinary token queries
  },

  // A requeued token returns to "waiting"; history records the requeue action
  status: {
    type: String,
    enum: ["waiting", "consulting", "completed", "skipped", "missed", "cancelled"],
    default: "waiting"
  },

  priority: {
    type: String,
    enum: ["normal", "urgent"],
    default: "normal"
  },
  priorityReason: { type: String, trim: true, default: "" },
  estimatedWaitingTime: { type: Number, min: 0, default: 0 },

  // Keep an audit trail when staff change status or priority
  activityHistory: [{
    action: {
      type: String,
      enum: ["created", "called", "completed", "skipped", "missed", "requeued", "cancelled", "priority_updated"],
      required: true
    },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    reason: { type: String, trim: true },
    changedAt: { type: Date, default: Date.now }
  }],

  createdAt: { type: Date, default: Date.now }
});

// Prevent duplicate token numbers for the same doctor and appointment date
// Keep sequence numbers unique for each doctor and appointment date
tokenSchema.index(
  { doctorId: 1, appointmentDate: 1, sequenceNumber: 1 },
  { unique: true }
);

module.exports = mongoose.model("Token", tokenSchema);
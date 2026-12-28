const mongoose = require("mongoose");

const doctorSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true
  },

  specialization: { type: String, required: true, trim: true },
  averageConsultationTime: { type: Number, required: true, min: 1 },

  // Keep new profiles unavailable until availability is set
  isAvailable: { type: Boolean, default: false },
  isOnBreak: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },

  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Doctor", doctorSchema);
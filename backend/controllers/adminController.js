const User = require("../models/User");
const Doctor = require("../models/Doctor");
const Token = require("../models/Token");
const bcrypt = require("bcrypt");

// Return basic hospital statistics for the admin dashboard
const getAnalytics = async (req, res) => {
  try {
    // Define today's UTC date range for token counts
    const todayStart = new Date();
    todayStart.setUTCHours(0, 0, 0, 0);

    const tomorrowStart = new Date(todayStart);
    tomorrowStart.setUTCDate(tomorrowStart.getUTCDate() + 1);

    const todayFilter = {
      appointmentDate: { $gte: todayStart, $lt: tomorrowStart }
    };

    // Load today's token history to measure completed waiting periods
  const todayTokens = await Token.find(todayFilter)
    .select("createdAt activityHistory");

  let totalWaitingMinutes = 0;
  let waitMeasurements = 0;

  for (const token of todayTokens) {
  // Waiting begins when the token is created
    let waitingStartedAt =
    token.activityHistory.find((entry) => entry.action === "created")?.changedAt
    || token.createdAt;

    for (const entry of token.activityHistory) {
    // Requeueing starts another waiting period
    if (entry.action === "requeued") {
      waitingStartedAt = entry.changedAt;
    }

    // When called, measure how many minutes the patient waited
    if (entry.action === "called" && waitingStartedAt) {
      const waitedMinutes =
        (new Date(entry.changedAt) - new Date(waitingStartedAt)) / 60000;

      if (waitedMinutes >= 0) {
        totalWaitingMinutes += waitedMinutes;
        waitMeasurements += 1;
      }

      waitingStartedAt = null;
    }
  }
}

// No completed wait periods today means there is no average yet
const averageWaitingTimeMinutes = waitMeasurements
  ? Math.round(totalWaitingMinutes / waitMeasurements)
  : null;

    // Run independent counts together instead of waiting for each one
    const [
      totalPatients,
      totalDoctors,
      bookingsToday,
      completedToday,
      missedToday,
      cancelledToday
    ] = await Promise.all([
      User.countDocuments({ role: "patient" }),
      Doctor.countDocuments(),
      Token.countDocuments(todayFilter),
      Token.countDocuments({ ...todayFilter, status: "completed" }),
      Token.countDocuments({ ...todayFilter, status: "missed" }),
      Token.countDocuments({ ...todayFilter, status: "cancelled" })
    ]);

    // Get each doctor's name and profile for today's statistics
const doctors = await Doctor.find().populate("userId", "name");

// Count today's bookings and outcomes separately for each doctor
const doctorStats = await Promise.all(
    doctors.map(async (doctor) => {
      const doctorFilter = {
      ...todayFilter,
      doctorId: doctor._id
      };

    const [bookings, completed, missed, cancelled] = await Promise.all([
      Token.countDocuments(doctorFilter),
      Token.countDocuments({ ...doctorFilter, status: "completed" }),
      Token.countDocuments({ ...doctorFilter, status: "missed" }),
      Token.countDocuments({ ...doctorFilter, status: "cancelled" })
    ]);

    return {
      doctorId: doctor._id,
      name: doctor.userId?.name,
      specialization: doctor.specialization,
      bookings,
      completed,
      missed,
      cancelled
     };
  })
);

    return res.status(200).json({
      totalPatients,
      totalDoctors,
      bookingsToday,
      completedToday,
      missedToday,
      cancelledToday,
      doctorStats,
      averageWaitingTimeMinutes, // Average minutes waited before being called
    });
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ message: "Unable to retrieve analytics" });
  }
};

// List all user accounts for the admin
const getUsers = async (req, res) => {
  try {
    const users = await User.find()
      // Exclude password hashes; return only useful account details
      .select("name email phone role createdAt")
      // Show recently created accounts first
      .sort({ createdAt: -1 });

    return res.status(200).json({ users });
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ message: "Unable to retrieve users" });
  }
};

const createStaff = async (req, res) => {
  try {
    const { name, email, phone, password, role } = req.body || {};

    // Only allow these staff roles
    if (!["receptionist", "admin"].includes(role)) {
      return res.status(400).json({ message: "Invalid staff role" });
    }

    if (
      ![name, email, phone, password].every(
        (value) => typeof value === "string" && value.trim()
      )
    ) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existing = await User.findOne({ email: normalizedEmail });

    if (existing) {
      return res.status(409).json({ message: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      password: hashedPassword,
      role
    });

    return res.status(201).json({
      message: "Staff account created successfully",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Email already registered" });
    }

    return res.status(500).json({ message: "Unable to create staff account" });
  }
};
// Update a user's contact details
const updateUser = async (req, res) => {
  try {
    const { name, email, phone } = req.body || {};

    if (
      typeof name !== "string" || !name.trim() ||
      typeof phone !== "string" || !phone.trim() ||
      typeof email !== "string"
    ) {
      return res.status(400).json({
        message: "Valid name, phone and email fields are required"
      });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Login accounts must retain an email
    if (!normalizedEmail && (user.password || user.role !== "patient")) {
      return res.status(400).json({
        message: "Email is required for login accounts"
      });
    }

    if (normalizedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({ message: "Invalid email address" });
    }

    user.name = name.trim();
    user.phone = phone.trim();
    user.email = normalizedEmail || undefined;

    await user.save();

    return res.status(200).json({
      message: "User updated successfully",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Email already registered" });
    }

    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    return res.status(500).json({ message: "Unable to update user" });
  }
};

module.exports = { getAnalytics, getUsers, createStaff, updateUser };
const Doctor = require("../models/Doctor");
const bcrypt = require("bcrypt");
const User = require("../models/User");

// List active doctors who are available and not on break
const listDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find({
      isActive: true,
      isAvailable: true,
      isOnBreak: false
    }).populate("userId", "name");

    return res.status(200).json({ doctors });
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ message: "Unable to retrieve doctors" });
  }
};

// Create a doctor's login account and doctor profile
const createDoctor = async (req, res) => {
  let createdUser;

  try {
    const {
      name,
      email,
      phone,
      password,
      specialization,
      averageConsultationTime
    } = req.body;

    // Check required fields
    if (
      !name ||
      !email ||
      !phone ||
      !password ||
      !specialization ||
      averageConsultationTime === undefined
    ) {
      return res.status(400).json({ message: "All doctor fields are required" });
    }

    // Ensure consultation time is a positive number
    const consultationMinutes = Number(averageConsultationTime);
    if (!Number.isFinite(consultationMinutes) || consultationMinutes < 1) {
      return res.status(400).json({
        message: "Average consultation time must be at least 1 minute"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(409).json({ message: "This email is already registered" });
    }

    // Hash the password and set the role on the server
    const hashedPassword = await bcrypt.hash(password, 10);
    createdUser = await User.create({
      name,
      email: normalizedEmail,
      phone,
      password: hashedPassword,
      role: "doctor"
    });

    // Link the doctor profile to its login account
    const doctor = await Doctor.create({
      userId: createdUser._id,
      specialization,
      averageConsultationTime: consultationMinutes
    });

    return res.status(201).json({
      message: "Doctor created successfully",
      doctor: {
        id: doctor._id,
        name: createdUser.name,
        email: createdUser.email,
        specialization: doctor.specialization,
        averageConsultationTime: doctor.averageConsultationTime,
        isAvailable: doctor.isAvailable,
        isActive: doctor.isActive
      }
    });
  } catch (error) {
    // Remove the account if creating its doctor profile failed
    if (createdUser) {
      await User.findByIdAndDelete(createdUser._id);
    }

    console.error(error.message);
    return res.status(500).json({ message: "Unable to create doctor" });
  }
};

// Update a doctor's profile details
const updateDoctor = async (req, res) => {
  try {
    const { specialization, averageConsultationTime } = req.body;

    // Require both fields for this update
    if (!specialization || averageConsultationTime === undefined) {
      return res.status(400).json({
        message: "Specialization and consultation time are required"
      });
    }

    // Check that consultation time is a positive number
    const consultationMinutes = Number(averageConsultationTime);
    if (!Number.isFinite(consultationMinutes) || consultationMinutes < 1) {
      return res.status(400).json({
        message: "Average consultation time must be at least 1 minute"
      });
    }

    // Find the doctor by the ID in the URL and update its profile
    const doctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      {
        specialization,
        averageConsultationTime: consultationMinutes
      },
      { new: true, runValidators: true }
    ).populate("userId", "name");

    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    return res.status(200).json({
      message: "Doctor updated successfully",
      doctor
    });
  } catch (error) {
    // Treat a malformed MongoDB ID as a bad request
    if (error.name === "CastError") {
    return res.status(400).json({ message: "Invalid doctor ID" });
}
    console.error(error.message);
    return res.status(500).json({ message: "Unable to update doctor" });
  }
};

// Update whether a doctor is available or on break
const updateDoctorAvailability = async (req, res) => {
  try {
    const { isAvailable, isOnBreak } = req.body;

    // Require real boolean values for both settings
    if (typeof isAvailable !== "boolean" || typeof isOnBreak !== "boolean") {
      return res.status(400).json({
        message: "isAvailable and isOnBreak must be true or false"
      });
    }

    // A doctor cannot be available and on break at the same time
    if (isAvailable && isOnBreak) {
      return res.status(400).json({
        message: "A doctor on break cannot be available"
      });
    }

    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    // Doctors may change availability only on their own profile
    if (
      req.user.role === "doctor" &&
      String(doctor.userId) !== String(req.user.id)
    ) {
      return res.status(403).json({ message: "You can update only your own availability" });
    }

    // A deactivated doctor cannot become available
    if (!doctor.isActive && isAvailable) {
      return res.status(400).json({
        message: "A deactivated doctor cannot be marked available"
      });
    }

    doctor.isAvailable = isAvailable;
    doctor.isOnBreak = isOnBreak;
    await doctor.save();

    return res.status(200).json({
      message: "Doctor availability updated",
      doctor: {
        id: doctor._id,
        isAvailable: doctor.isAvailable,
        isOnBreak: doctor.isOnBreak,
        isActive: doctor.isActive
      }
    });
  } catch (error) {
    // Treat a malformed MongoDB ID as a bad request
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid doctor ID" });
    }

    console.error(error.message);
    return res.status(500).json({ message: "Unable to update doctor availability" });
  }
};

// Activate or deactivate a doctor profile
const updateDoctorStatus = async (req, res) => {
  try {
    const { isActive } = req.body;

    // Accept only a true or false status
    if (typeof isActive !== "boolean") {
      return res.status(400).json({ message: "isActive must be true or false" });
    }

    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    doctor.isActive = isActive;

    // Deactivated doctors cannot remain available or on break
    if (!isActive) {
      doctor.isAvailable = false;
      doctor.isOnBreak = false;
    }

    await doctor.save();

    return res.status(200).json({
      message: "Doctor status updated",
      doctor: {
        id: doctor._id,
        isActive: doctor.isActive,
        isAvailable: doctor.isAvailable,
        isOnBreak: doctor.isOnBreak
      }
    });
  } catch (error) {
    // Treat a malformed MongoDB ID as a bad request
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid doctor ID" });
    }

    console.error(error.message);
    return res.status(500).json({ message: "Unable to update doctor status" });
  }
};

// Find the doctor profile linked to the logged-in user
const getMyDoctorProfile = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user.id })
      .populate("userId", "name");

    if (!doctor) {
      return res.status(404).json({ message: "Doctor profile not found" });
    }

    return res.status(200).json({ doctor });
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({
      message: "Unable to retrieve doctor profile"
    });
  }
};

// Get active doctors for the reception desk
const getStaffDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find({ isActive: true })
      .populate("userId", "name");

    return res.status(200).json({ doctors });
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({
      message: "Unable to retrieve doctors"
    });
  }
};

// Get all doctor profiles for the admin
const getAllDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find()
      .populate("userId", "name email");

    return res.status(200).json({ doctors });
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({
      message: "Unable to retrieve doctors"
    });
  }
};

module.exports = { listDoctors, createDoctor, updateDoctor, updateDoctorAvailability, updateDoctorStatus, getMyDoctorProfile, getStaffDoctors, getAllDoctors };
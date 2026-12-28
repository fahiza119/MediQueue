const crypto = require("crypto");
const User = require("../models/User");
const Doctor = require("../models/Doctor");
const Token = require("../models/Token");
const calculateQueueEstimates = require("../utils/queueEstimates");

// Book an online token
const createOnlineToken = async (req, res) => {
  try {
    const { doctorId, appointmentDate } = req.body || {};

    if (!doctorId || !appointmentDate) {
      return res.status(400).json({
        message: "Doctor and appointment date are required"
      });
    }

    const bookingDate = new Date(appointmentDate);

    if (Number.isNaN(bookingDate.getTime())) {
      return res.status(400).json({
        message: "Invalid appointment date"
      });
    }

    bookingDate.setUTCHours(0, 0, 0, 0);

    const doctor = await Doctor.findById(doctorId);

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor not found"
      });
    }

    if (!doctor.isActive || !doctor.isAvailable || doctor.isOnBreak) {
      return res.status(400).json({
        message: "Doctor is not available for booking"
      });
    }

    // Find the latest token for this doctor and date
    const lastToken = await Token.findOne({
      doctorId,
      appointmentDate: bookingDate
    }).sort({ sequenceNumber: -1 });

    const sequenceNumber = lastToken
      ? lastToken.sequenceNumber + 1
      : 1;

    const prefix =
      doctor.specialization
        .replace(/[^a-zA-Z]/g, "")
        .slice(0, 5)
        .toUpperCase() || "DOC";

    const tokenNumber =
      `${prefix}${String(sequenceNumber).padStart(3, "0")}`;

    const token = await Token.create({
      tokenNumber,
      sequenceNumber,
      patientId: req.user.id,
      doctorId,
      bookingType: "online",
      appointmentDate: bookingDate,
      activityHistory: [
        {
          action: "created",
          changedBy: req.user.id
        }
      ]
    });

    return res.status(201).json({
      message: "Token booked successfully",
      token: {
        id: token._id,
        tokenNumber: token.tokenNumber,
        sequenceNumber: token.sequenceNumber,
        doctorId: token.doctorId,
        appointmentDate: token.appointmentDate,
        bookingType: token.bookingType,
        status: token.status,
        priority: token.priority,
        estimatedWaitingTime: token.estimatedWaitingTime
      }
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid doctor ID"
      });
    }

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Please retry this booking"
      });
    }

    console.error(error.message);

    return res.status(500).json({
      message: "Unable to book token"
    });
  }
};

// Get the logged-in patient's booking history
const getMyTokens = async (req, res) => {
  try {
    const tokens = await Token.find({
      patientId: req.user.id
    })
      .populate({
        path: "doctorId",
        select: "specialization averageConsultationTime",
        populate: {
          path: "userId",
          select: "name"
        }
      })
      .sort({
        appointmentDate: -1,
        sequenceNumber: 1
      });

    // Calculate current waiting times
    const updatedTokens = await Promise.all(
      tokens.map(async (patientToken) => {
        const result = patientToken.toObject();
        const doctor = patientToken.doctorId;

        if (patientToken.status !== "waiting" || !doctor) {
          return {
            ...result,
            patientsAhead: null,
            currentlyServing: null
          };
        }

        const activeQueue = await Token.find({
          doctorId: doctor._id,
          appointmentDate: patientToken.appointmentDate,
          status: {
            $in: ["consulting", "waiting"]
          }
        });

        const estimates = calculateQueueEstimates(
          activeQueue,
          doctor.averageConsultationTime
        );

        const estimate = estimates.byTokenId.get(
          String(patientToken._id)
        );

        return {
          ...result,
          patientsAhead: estimate?.patientsAhead ?? null,
          currentlyServing: estimates.currentlyServing,
          estimatedWaitingTime:
            estimate?.estimatedWaitingTime ?? null
        };
      })
    );

    return res.status(200).json({
      tokens: updatedTokens
    });
  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      message: "Unable to retrieve token history"
    });
  }
};

// Get today's queue for an authorized staff member
const getDoctorQueue = async (req, res) => {
  try {
    const { doctorId } = req.params;

    const queueDate = new Date();
    queueDate.setUTCHours(0, 0, 0, 0);

    const doctor = await Doctor.findById(doctorId)
      .populate("userId", "name");

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor not found"
      });
    }

    // Doctors can view only their own queue
    if (
      req.user.role === "doctor" &&
      (!doctor.userId ||
        String(doctor.userId._id) !== String(req.user.id))
    ) {
      return res.status(403).json({
        message: "You can view only your own queue"
      });
    }

    const tokens = await Token.find({
      doctorId,
      appointmentDate: queueDate,
      status: {
        $nin: ["completed", "cancelled"]
      }
    }).populate("patientId", "name phone");

    // Sort the queue by status and priority
    const statusOrder = {
      consulting: 0,
      waiting: 1,
      skipped: 2,
      missed: 3
    };

    tokens.sort((a, b) => {
      const statusDifference =
        statusOrder[a.status] - statusOrder[b.status];

      if (statusDifference !== 0) {
        return statusDifference;
      }

      if (a.status === "waiting" && a.priority !== b.priority) {
        return a.priority === "urgent" ? -1 : 1;
      }

      return a.sequenceNumber - b.sequenceNumber;
    });

    // Calculate waiting times using the shared helper
    const estimates = calculateQueueEstimates(
      tokens,
      doctor.averageConsultationTime
    );

    tokens.forEach((token) => {
      if (token.status === "consulting") {
        token.estimatedWaitingTime = 0;
      }

      if (token.status === "waiting") {
        token.estimatedWaitingTime =
          estimates.byTokenId.get(String(token._id))
            ?.estimatedWaitingTime ?? 0;
      }
    });

    // Calculate today's completed consultations
    const todayStart = new Date();
    todayStart.setUTCHours(0, 0, 0, 0);

    const tomorrowStart = new Date(todayStart);
    tomorrowStart.setUTCDate(
      tomorrowStart.getUTCDate() + 1
    );

    const dailyConsultationCount = await Token.countDocuments({
      doctorId,
      status: "completed",
      activityHistory: {
        $elemMatch: {
          action: "completed",
          changedAt: {
            $gte: todayStart,
            $lt: tomorrowStart
          }
        }
      }
    });

    return res.status(200).json({
      doctor: {
        id: doctor._id,
        name: doctor.userId?.name,
        specialization: doctor.specialization
      },
      queue: tokens,
      dailyConsultationCount
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid doctor ID"
      });
    }

    console.error(error.message);

    return res.status(500).json({
      message: "Unable to retrieve doctor queue"
    });
  }
};

// Register a walk-in patient and create a token
const createWalkInToken = async (req, res) => {
  try {
    const {
      name,
      phone,
      email,
      doctorId,
      appointmentDate
    } = req.body || {};

    if (
      typeof name !== "string" || !name.trim() ||
      typeof phone !== "string" || !phone.trim() ||
      !doctorId ||
      !appointmentDate
    ) {
      return res.status(400).json({
        message: "Name, phone, doctor, and appointment date are required"
      });
    }

    const bookingDate = new Date(appointmentDate);

    if (Number.isNaN(bookingDate.getTime())) {
      return res.status(400).json({
        message: "Invalid appointment date"
      });
    }

    bookingDate.setUTCHours(0, 0, 0, 0);

    const doctor = await Doctor.findById(doctorId);

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor not found"
      });
    }

    if (!doctor.isActive || !doctor.isAvailable || doctor.isOnBreak) {
      return res.status(400).json({
        message: "Doctor is not available for booking"
      });
    }

    const normalizedEmail =
      typeof email === "string" && email.trim()
        ? email.trim().toLowerCase()
        : undefined;

    // Create a walk-in patient record
    const patient = await User.create({
      name: name.trim(),
      phone: phone.trim(),
      email: normalizedEmail,
      role: "patient"
    });

    const lastToken = await Token.findOne({
      doctorId,
      appointmentDate: bookingDate
    }).sort({ sequenceNumber: -1 });

    const sequenceNumber = lastToken
      ? lastToken.sequenceNumber + 1
      : 1;

    const prefix =
      doctor.specialization
        .replace(/[^a-zA-Z]/g, "")
        .slice(0, 5)
        .toUpperCase() || "DOC";

    const tokenNumber =
      `${prefix}${String(sequenceNumber).padStart(3, "0")}`;

    // Generate the private tracking code
    const trackingCode = crypto.randomBytes(32).toString("hex");

    const token = await Token.create({
      tokenNumber,
      sequenceNumber,
      patientId: patient._id,
      doctorId,
      bookingType: "walk-in",
      appointmentDate: bookingDate,
      trackingCode,
      activityHistory: [
        {
          action: "created",
          changedBy: req.user.id
        }
      ]
    });

    return res.status(201).json({
      message: "Walk-in patient registered and token created",
      patient: {
        id: patient._id,
        name: patient.name,
        phone: patient.phone
      },
      token: {
        id: token._id,
        tokenNumber: token.tokenNumber,
        sequenceNumber: token.sequenceNumber,
        bookingType: token.bookingType,
        appointmentDate: token.appointmentDate,
        status: token.status
      },
      trackingCode
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid doctor ID"
      });
    }

    if (error.code === 11000) {
      return res.status(409).json({
        message: "A patient with this email or token number already exists"
      });
    }

    console.error(error.message);

    return res.status(500).json({
      message: "Unable to register walk-in patient"
    });
  }
};

// Track a walk-in token using its private code
const trackWalkInToken = async (req, res) => {
  try {
    const { trackingCode } = req.params;

    if (!/^[a-f0-9]{64}$/i.test(trackingCode)) {
      return res.status(404).json({
        message: "Tracking code not found"
      });
    }

    const token = await Token.findOne({
      trackingCode,
      bookingType: "walk-in"
    }).populate({
      path: "doctorId",
      select: "specialization averageConsultationTime",
      populate: {
        path: "userId",
        select: "name"
      }
    });

    if (!token) {
      return res.status(404).json({
        message: "Tracking code not found"
      });
    }

    const doctor = token.doctorId;

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor profile not found"
      });
    }

    const activeQueue = await Token.find({
      doctorId: doctor._id,
      appointmentDate: token.appointmentDate,
      status: {
        $in: ["consulting", "waiting"]
      }
    });

    const estimates = calculateQueueEstimates(
      activeQueue,
      doctor.averageConsultationTime
    );

    const estimate = estimates.byTokenId.get(
      String(token._id)
    );

    const currentlyServing = estimates.currentlyServing;
    const patientsAhead = estimate?.patientsAhead ?? 0;
    const estimatedWaitingTime =
      estimate?.estimatedWaitingTime ?? 0;

    // Return queue information without patient contact details
    return res.status(200).json({
      doctor: {
        name: doctor.userId?.name,
        specialization: doctor.specialization
      },
      token: {
        tokenNumber: token.tokenNumber,
        status: token.status,
        appointmentDate: token.appointmentDate
      },
      currentlyServing,
      patientsAhead,
      estimatedWaitingTime
    });
  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      message: "Unable to retrieve token status"
    });
  }
};

// Cancel a waiting token
const cancelToken = async (req, res) => {
  try {
    const token = await Token.findById(req.params.id)
      .populate({
        path: "doctorId",
        populate: {
          path: "userId",
          select: "name"
        }
      });

    if (!token) {
      return res.status(404).json({
        message: "Token not found"
      });
    }

    const doctor = token.doctorId;

    // Patients can cancel only their own tokens
    if (
      req.user.role === "patient" &&
      String(token.patientId) !== String(req.user.id)
    ) {
      return res.status(403).json({
        message: "You can cancel only your own token"
      });
    }

    // Doctors can manage only their own queues
    if (
      req.user.role === "doctor" &&
      (!doctor?.userId ||
        String(doctor.userId._id) !== String(req.user.id))
    ) {
      return res.status(403).json({
        message: "You can manage only your own queue"
      });
    }

    if (token.status !== "waiting") {
      return res.status(409).json({
        message: "Only a waiting token can be cancelled"
      });
    }

    const reason =
      typeof req.body?.reason === "string"
        ? req.body.reason.trim()
        : "";

    token.status = "cancelled";

    token.activityHistory.push({
      action: "cancelled",
      changedBy: req.user.id,
      reason
    });

    await token.save();

    return res.status(200).json({
      message: "Token cancelled",
      token: {
        id: token._id,
        tokenNumber: token.tokenNumber,
        status: token.status
      }
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid token ID"
      });
    }

    console.error(error.message);

    return res.status(500).json({
      message: "Unable to cancel token"
    });
  }
};

// Get today's reception statistics
const getDailyReceptionSummary = async (req, res) => {
  try {
    const todayStart = new Date();
    todayStart.setUTCHours(0, 0, 0, 0);

    const tomorrowStart = new Date(todayStart);
    tomorrowStart.setUTCDate(
      tomorrowStart.getUTCDate() + 1
    );

    const todayFilter = {
      appointmentDate: {
        $gte: todayStart,
        $lt: tomorrowStart
      },
      status: { $ne: "cancelled" }
    };

    const [patients, onlineBookings, walkInBookings] =
      await Promise.all([
        Token.distinct("patientId", todayFilter),

        Token.countDocuments({
          ...todayFilter,
          bookingType: "online"
        }),

        Token.countDocuments({
          ...todayFilter,
          bookingType: "walk-in"
        })
      ]);

    return res.status(200).json({
      dailyPatientCount: patients.length,
      onlineBookings,
      walkInBookings,
      totalBookings: onlineBookings + walkInBookings
    });
  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      message: "Unable to retrieve daily reception summary"
    });
  }
};

// Export all controller functions
module.exports = {
  createOnlineToken,
  createWalkInToken,
  trackWalkInToken,
  getMyTokens,
  getDoctorQueue,
  cancelToken,
  getDailyReceptionSummary
};
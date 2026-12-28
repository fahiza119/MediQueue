const User = require("../models/User");

// Return patient records for authorized staff
const getPatients = async (req, res) => {
  try {
    const patients = await User.find({ role: "patient" })
      // Return only safe patient fields; never include password hashes
      .select("name email phone createdAt")
      // Show recently registered patients first
      .sort({ createdAt: -1 });

    return res.status(200).json({ patients });
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ message: "Unable to retrieve patients" });
  }
};

module.exports = { getPatients };
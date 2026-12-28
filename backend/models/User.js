const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: {
  type: String,
  required: false, // A walk-in patient may not provide an email
  unique: true,
  sparse: true, // Allows multiple patient records without an email
  lowercase: true,
  trim: true
},
phone: { type: String, required: true, trim: true },
// Login credentials are optional for walk-in-only patient records
password: { type: String, required: false },
  role: {
    type: String,
    enum: ["patient", "receptionist", "doctor", "admin"],
    default: "patient"
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("User", userSchema);
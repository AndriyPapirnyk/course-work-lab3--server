const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  uid: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  role: { type: String, default: "Розробник" },
  isInside: { type: Boolean, default: false },
  lastActive: { type: Date, default: Date.now },
});

module.exports = mongoose.model("User", userSchema);

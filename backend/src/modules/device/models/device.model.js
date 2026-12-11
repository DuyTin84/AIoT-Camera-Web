const mongoose = require("mongoose");

const deviceSchema = new mongoose.Schema(
  {
    cameraCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
    },
    location: {
      type: String,
      default: "",
    },
    description: {
      type: String,
      default: "",
    },
    lastSeenAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: "devices",
  },
);
module.exports = mongoose.model("Device", deviceSchema);

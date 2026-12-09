const mongoose = require("mongoose");

const deviceStatusSchema = new mongoose.Schema(
  {
    deviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Device",
      required: true,
    },
    reportedStatus: {
      type: String,
      enum: ["online", "offline"],
      required: true,
    },
    temperature: {
      type: Number,
      required: true,
    },
    cpuUsage: {
      type: Number,
      min: 0,
      max: 100,
      required: true,
    },
    memoryUsage: {
      type: Number,
      min: 0,
      max: 100,
      required: true,
    },
    timezone: {
      type: String,
      required: true,
    },
    recordedAt: {
      type: Date,
      required: true,
    },
    receivedAt: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
    collection: "device_statuses",
  },
);
deviceStatusSchema.index({ deviceId: 1, recordedAt: -1 });
module.exports = mongoose.model("DeviceStatus", deviceStatusSchema);

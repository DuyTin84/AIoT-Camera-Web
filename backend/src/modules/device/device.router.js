const express = require("express");

const deviceController = require("./device.controller.js");

const validate = require("../../middlewares/validate.middleware.js");

const { telemetryQuerySchema } = require("./device.validation.js");

const router = express.Router();

// GET /api/devices
router.get("/", deviceController.getDevices);

// GET /api/devices/:id/telemetry
router.get(
  "/:id/telemetry",
  validate(telemetryQuerySchema),
  deviceController.getDeviceTelemetry,
);

// GET /api/devices/:id
router.get("/:id", deviceController.getDeviceDetail);

module.exports = router;

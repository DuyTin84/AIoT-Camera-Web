const express = require("express");

const deviceController = require("../controllers/device.controller.js");

const validate = require("../../../middlewares/validate.middleware.js");

const {
  deviceIdSchema,
  telemetryQuerySchema,
} = require("../validations/device.validation.js");

const router = express.Router();

// GET /api/devices
router.get("/", deviceController.getDevices);

// GET /api/devices/:id/telemetry
router.get(
  "/:id/telemetry",
  validate(deviceIdSchema, "params", 400),
  validate(telemetryQuerySchema, "query"),
  deviceController.getDeviceTelemetry,
);

// GET /api/devices/:id
router.get(
  "/:id",
  validate(deviceIdSchema, "params", 400),
  deviceController.getDeviceDetail,
);

module.exports = router;

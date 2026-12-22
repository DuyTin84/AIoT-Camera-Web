const express = require("express");

const deviceController = require("../controllers/device.controller.js");

const validate = require("../../../middlewares/validate.middleware.js");
const authenticate = require("../../../middlewares/authenticate.middleware.js");
const authorize = require("../../../middlewares/authorize.middleware.js");
const { PERMISSIONS } = require("../../../constants/rbac/rbac.constants.js");

const {
  deviceIdSchema,
  telemetryQuerySchema,
} = require("../validations/device.validation.js");

const router = express.Router();

router.use(authenticate); // Apply authentication middleware to all routes in this router

// GET /api/devices
router.get(
  "/",
  authorize(PERMISSIONS.DEVICE_READ),
  deviceController.getDevices,
);

// GET /api/devices/:id/telemetry
router.get(
  "/:id/telemetry",
  authorize(PERMISSIONS.DEVICE_READ),
  validate(deviceIdSchema, "params", 400),
  validate(telemetryQuerySchema, "query"),
  deviceController.getDeviceTelemetry,
);

// GET /api/devices/:id
router.get(
  "/:id",
  authorize(PERMISSIONS.DEVICE_READ),
  validate(deviceIdSchema, "params", 400),
  deviceController.getDeviceDetail,
);

module.exports = router;

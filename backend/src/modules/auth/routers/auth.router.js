const express = require("express");

const authController = require("../controllers/auth.controller.js");
const { loginSchema } = require("../validations/auth.validation.js");
const validate = require("../../../middlewares/validate.middleware.js");
const authenticate = require("../../../middlewares/authenticate.middleware.js");
const {
  loginLimiter,
} = require("../../../middlewares/rate-limit.middleware.js");

const router = express.Router();

router.post(
  "/login",
  loginLimiter,
  validate(loginSchema, "body"),
  authController.login,
);
router.post("/refresh", authController.refresh);
router.post("/logout", authController.logout);
router.get("/me", authenticate, authController.me);

module.exports = router;

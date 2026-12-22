const express = require("express");

const userController = require("../controllers/user.controller.js");

const {
  userIdParamSchema,
  creteUserSchema,
  updateUserSchema,
} = require("../validations/user.validation.js");
const validate = require("../../../middlewares/validate.middleware.js");
const authenticate = require("../../../middlewares/authenticate.middleware.js");
const authorize = require("../../../middlewares/authorize.middleware.js");
const { PERMISSIONS } = require("../../../constants/rbac/rbac.constants.js");

const router = express.Router();

router.use(authenticate);

router.get("/", authorize(PERMISSIONS.USER_READ), userController.listUsers);
router.get(
  "/:id",
  authorize(PERMISSIONS.USER_READ),
  validate(userIdParamSchema, "params", 400),
  userController.getUserDetails,
);
router.post(
  "/",
  authorize(PERMISSIONS.USER_CREATE),
  validate(creteUserSchema, "body", 422),
  userController.createUser,
);
router.put(
  "/:id",
  authorize(PERMISSIONS.USER_UPDATE),
  validate(userIdParamSchema, "params", 400),
  validate(updateUserSchema, "body", 422),
  userController.updateUser,
);
router.delete(
  "/:id",
  authorize(PERMISSIONS.USER_DELETE),
  validate(userIdParamSchema, "params", 400),
  userController.deleteUser,
);

module.exports = router;

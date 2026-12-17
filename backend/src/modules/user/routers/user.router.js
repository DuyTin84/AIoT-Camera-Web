const express = require("express");

const userController = require("../controllers/user.controller.js");

const {
  userIdParamSchema,
  creteUserSchema,
  updateUserSchema,
} = require("../validations/user.validation.js");
const validate = require("../../../middlewares/validate.middleware.js");
const authenticate = require("../../../middlewares/authenticate.middleware.js");

const router = express.Router();

router.use(authenticate);

router.get("/", userController.listUsers);
router.get(
  "/:id",
  validate(userIdParamSchema, "params", 400),
  userController.getUserDetails,
);
router.post(
  "/",
  validate(creteUserSchema, "body", 422),
  userController.createUser,
);
router.put(
  "/:id",
  validate(userIdParamSchema, "params", 400),
  validate(updateUserSchema, "body", 422),
  userController.updateUser,
);
router.delete(
  "/:id",
  validate(userIdParamSchema, "params", 400),
  userController.deleteUser,
);

module.exports = router;

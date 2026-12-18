const express = require("express");

const roleController = require("../controllers/role.controller.js");
const {
  roleIdParamSchema,
  createRoleSchema,
  updateRoleSchema,
} = require("../validations/role.validation.js");
const validate = require("../../../middlewares/validate.middleware.js");
const authenticate = require("../../../middlewares/authenticate.middleware.js");

const router = express.Router();

router.use(authenticate);

router.get("/", roleController.listRoles);
router.get(
  "/:id",
  validate(roleIdParamSchema, "params", 400),
  roleController.getRoleDetail,
);
router.post(
  "/",
  validate(createRoleSchema, "body", 422),
  roleController.createRole,
);
router.put(
  "/:id",
  validate(roleIdParamSchema, "params", 400),
  validate(updateRoleSchema, "body", 422),
  roleController.updateRole,
);
router.delete(
  "/:id",
  validate(roleIdParamSchema, "params", 400),
  roleController.deleteRole,
);

module.exports = router;

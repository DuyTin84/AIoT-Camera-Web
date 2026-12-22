const express = require("express");

const roleController = require("../controllers/role.controller.js");
const {
  roleIdParamSchema,
  createRoleSchema,
  updateRoleSchema,
} = require("../validations/role.validation.js");
const validate = require("../../../middlewares/validate.middleware.js");
const authenticate = require("../../../middlewares/authenticate.middleware.js");
const authorize = require("../../../middlewares/authorize.middleware.js");
const { PERMISSIONS } = require("../../../constants/rbac/rbac.constants.js");

const router = express.Router();

router.use(authenticate);

router.get("/", authorize(PERMISSIONS.ROLE_READ), roleController.listRoles);
router.get(
  "/:id",
  authorize(PERMISSIONS.ROLE_READ),
  validate(roleIdParamSchema, "params", 400),
  roleController.getRoleDetail,
);
router.post(
  "/",
  authorize(PERMISSIONS.ROLE_CREATE),
  validate(createRoleSchema, "body", 422),
  roleController.createRole,
);
router.put(
  "/:id",
  authorize(PERMISSIONS.ROLE_UPDATE),
  validate(roleIdParamSchema, "params", 400),
  validate(updateRoleSchema, "body", 422),
  roleController.updateRole,
);
router.delete(
  "/:id",
  authorize(PERMISSIONS.ROLE_DELETE),
  validate(roleIdParamSchema, "params", 400),
  roleController.deleteRole,
);

module.exports = router;

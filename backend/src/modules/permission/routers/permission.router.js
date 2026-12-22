const express = require("express");

const permissionController = require("../controllers/permission.controller.js");
const {
  permissionIdParamSchema,
  createPermissionSchema,
  updatePermissionSchema,
} = require("../validations/permission.validation.js");
const validate = require("../../../middlewares/validate.middleware.js");
const authenticate = require("../../../middlewares/authenticate.middleware.js");
const authorize = require("../../../middlewares/authorize.middleware.js");
const { PERMISSIONS } = require("../../../constants/rbac/rbac.constants.js");

const router = express.Router();

router.use(authenticate);

router.get(
  "/",
  authorize(PERMISSIONS.PERMISSION_READ),
  permissionController.listPermissions,
);
router.get(
  "/:id",
  authorize(PERMISSIONS.PERMISSION_READ),
  validate(permissionIdParamSchema, "params", 400),
  permissionController.getPermissionDetail,
);
router.post(
  "/",
  authorize(PERMISSIONS.PERMISSION_CREATE),
  validate(createPermissionSchema, "body", 422),
  permissionController.createPermission,
);
router.put(
  "/:id",
  authorize(PERMISSIONS.PERMISSION_UPDATE),
  validate(permissionIdParamSchema, "params", 400),
  validate(updatePermissionSchema, "body", 422),
  permissionController.updatePermission,
);
router.delete(
  "/:id",
  authorize(PERMISSIONS.PERMISSION_DELETE),
  validate(permissionIdParamSchema, "params", 400),
  permissionController.deletePermission,
);

module.exports = router;

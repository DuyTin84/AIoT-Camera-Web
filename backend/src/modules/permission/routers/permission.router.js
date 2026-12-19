const express = require("express");

const permissionController = require("../controllers/permission.controller.js");
const {
  permissionIdParamSchema,
  createPermissionSchema,
  updatePermissionSchema,
} = require("../validations/permission.validation.js");
const validate = require("../../../middlewares/validate.middleware.js");
const authenticate = require("../../../middlewares/authenticate.middleware.js");

const router = express.Router();

router.use(authenticate);

router.get("/", permissionController.listPermissions);
router.get(
  "/:id",
  validate(permissionIdParamSchema, "params", 400),
  permissionController.getPermissionDetail,
);
router.post(
  "/",
  validate(createPermissionSchema, "body", 422),
  permissionController.createPermission,
);
router.put(
  "/:id",
  validate(permissionIdParamSchema, "params", 400),
  validate(updatePermissionSchema, "body", 422),
  permissionController.updatePermission,
);
router.delete(
  "/:id",
  validate(permissionIdParamSchema, "params", 400),
  permissionController.deletePermission,
);

module.exports = router;

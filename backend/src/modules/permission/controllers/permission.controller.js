const permissionService = require("../services/permission.service.js");
const { success } = require("../../../core/response/api-response.helper.js");

async function listPermissions(req, res, next) {
  try {
    const data = await permissionService.listPermissions();
    return success(res, data, "Fetch permissions successfully");
  } catch (error) {
    next(error);
  }
}

async function getPermissionDetail(req, res, next) {
  try {
    // console.log("Permission ID:", req.validated.params.id);
    const data = await permissionService.getPermissionById(
      req.validated.params.id,
    );
    return success(res, data, "Fetch permission detail successfully");
  } catch (error) {
    next(error);
  }
}

async function createPermission(req, res, next) {
  try {
    const data = await permissionService.createPermission(req.validated.body);
    return success(res, data, "Create permission successfully", 201);
  } catch (error) {
    next(error);
  }
}

async function updatePermission(req, res, next) {
  try {
    const data = await permissionService.updatePermission(
      req.validated.params.id,
      req.validated.body,
    );
    return success(res, data, "Update permission successfully");
  } catch (error) {
    next(error);
  }
}

async function deletePermission(req, res, next) {
  try {
    const data = await permissionService.deletePermission(
      req.validated.params.id,
    );
    return success(res, data, "Delete permission successfully");
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listPermissions,
  getPermissionDetail,
  createPermission,
  updatePermission,
  deletePermission,
};

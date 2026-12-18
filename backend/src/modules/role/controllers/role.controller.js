const roleService = require("../services/role.service.js");
const { success } = require("../../../core/response/api-response.helper.js");

async function listRoles(req, res, next) {
  try {
    const data = await roleService.listRoles();
    return success(res, data, "Fetch roles successfully");
  } catch (error) {
    next(error);
  }
}

async function getRoleDetail(req, res, next) {
  try {
    const data = await roleService.getRoleById(req.validated.params.id);
    return success(res, data, "Fetch role details successfully");
  } catch (error) {
    next(error);
  }
}

async function createRole(req, res, next) {
  try {
    const data = await roleService.createRole(req.validated.body);
    return success(res, data, "Create role successfully", 201);
  } catch (error) {
    next(error);
  }
}

async function updateRole(req, res, next) {
  try {
    const data = await roleService.updateRole(
      req.validated.params.id,
      req.validated.body,
    );
    return success(res, data, "Update role successfully");
  } catch (error) {
    next(error);
  }
}

async function deleteRole(req, res, next) {
  try {
    const data = await roleService.deleteRole(req.validated.params.id);
    return success(res, data, "Delete role successfully");
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listRoles,
  getRoleDetail,
  createRole,
  updateRole,
  deleteRole,
};

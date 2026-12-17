const userService = require("../services/user.service.js");
const { success } = require("../../../core/response/api-response.helper.js");

//Lay danh sach user, sap xep theo createdAt giam dan
async function listUsers(req, res, next) {
  try {
    const data = await userService.listUsers();
    return success(res, data, "Fetch users successfully");
  } catch (error) {
    next(error);
  }
}

//Lay thong tin user theo id; neu khong tim thay user, throw NotFoundError
async function getUserDetails(req, res, next) {
  try {
    const data = await userService.getUserById(req.validated.params.id);
    return success(res, data, "Fetch user details successfully");
  } catch (error) {
    next(error);
  }
}

//Tao user moi
async function createUser(req, res, next) {
  try {
    const data = await userService.createUser(req.validated.body);
    return success(res, data, "Create user successfully", 201);
  } catch (error) {
    next(error);
  }
}

//
async function updateUser(req, res, next) {
  try {
    const data = await userService.updateUser(
      req.validated.params.id,
      req.validated.body,
      req.user.id,
    );
    return success(res, data, "Update user successfully");
  } catch (error) {
    next(error);
  }
}

async function deleteUser(req, res, next) {
  try {
    const data = await userService.deleteUser(
      req.validated.params.id,
      req.user.id,
    );
    return success(res, data, "Delete user successfully");
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listUsers,
  getUserDetails,
  createUser,
  updateUser,
  deleteUser,
};

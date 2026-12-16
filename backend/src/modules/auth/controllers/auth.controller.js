const authService = require("../services/auth.service.js");
const { success } = require("../../../core/response/api-response.helper.js");

async function login(req, res, next) {
  try {
    const data = await authService.login(req.validated.body);
    return success(res, data, "Login successful");
  } catch (error) {
    next(error);
  }
}

async function me(req, res, next) {
  try {
    return success(res, req.user, "Fetch current user successfully");
  } catch (error) {
    next(error);
  }
}

module.exports = {
  login,
  me,
};

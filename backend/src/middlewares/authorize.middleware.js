const {
  UnauthorizedError,
  ForbiddenError,
} = require("../core/errors/index.js");

//Kiem tra dang nhap va quyen truy cap cua nguoi dung
function authorize(...requiredPermissions) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new UnauthorizedError("Authentication required"));
    }

    const userPermissions = req.user.permissions || [];
    const hasAllPermissions = requiredPermissions.every((code) =>
      userPermissions.includes(code),
    ); //Lay quyen cua he thong va so sanh voi quyen cua nguoi dung, neu nguoi dung khong co quyen trung voi quyen cua he thong thi tra ve ForbiddenError

    if (!hasAllPermissions) {
      return next(
        new ForbiddenError("You do not have permission to perform this action"),
      );
    }

    return next();
  };
}

module.exports = authorize;

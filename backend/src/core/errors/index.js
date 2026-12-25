const {
  ERROR_CODES,
} = require("../../constants/messages/error-codes.constants.js");

class AppError extends Error {
  constructor(message, statusCode, errorCode, errors = [], params = {}) {
    super(message); //Bắt buộc gọi trong constructor của class con trước khi dùng this; gán this.message cho lỗi.

    this.name = this.constructor.name; //Gán tên class con cho thuộc tính name của lỗi (ví dụ: "BadRequestError", "NotFoundError")
    this.statusCode = statusCode; //Mã HTTP (ví dụ 400, 404, 422)
    this.errorCode = errorCode; //Mã lỗi chuẩn hóa từ ERROR_CODES (ví dụ "BAD_REQUEST", "NOT_FOUND")
    this.errors = errors; //errors = []: Mặc định là mảng rỗng, dùng khi cần trả kèm danh sách chi tiết từng trường bị lỗi
    this.params = params; //params = {}: Mặc định là object rỗng, dùng khi cần truyền thêm thông tin bổ sung về lỗi (ví dụ: { field: "username" })
  }
}

class BadRequestError extends AppError {
  constructor(
    message = "Bad Request",
    errorCode = ERROR_CODES.BAD_REQUEST,
    params = {},
  ) {
    //Gán giá trị mặc định cho message nếu không được truyền vào
    super(message, 400, errorCode, [], params); //Goi constructor của class cha AppError với các tham số: message, statusCode, errorCode
  }
}
class UnauthorizedError extends AppError {
  constructor(
    message = "Unauthorized",
    errorCode = ERROR_CODES.UNAUTHORIZED,
    params = {},
  ) {
    super(message, 401, errorCode, [], params);
  }
}

class ForbiddenError extends AppError {
  constructor(
    message = "Forbidden",
    errorCode = ERROR_CODES.FORBIDDEN,
    params = {},
  ) {
    super(message, 403, errorCode, [], params);
  }
}

class NotFoundError extends AppError {
  constructor(
    message = "Resource not found",
    errorCode = ERROR_CODES.NOT_FOUND,
    params = {},
  ) {
    super(message, 404, errorCode, [], params);
  }
}

class ConflictError extends AppError {
  constructor(
    message = "Resource already exists",
    errorCode = ERROR_CODES.CONFLICT,
    params = {},
  ) {
    super(message, 409, errorCode, [], params);
  }
}
class UnprocessableError extends AppError {
  constructor(errors = []) {
    super("Validation failed", 422, ERROR_CODES.VALIDATION_FAILED, errors);
  }
}

class TooManyRequestsError extends AppError {
  constructor(
    message = "Too many requests",
    errorCode = ERROR_CODES.TOO_MANY_REQUESTS,
    params = {},
  ) {
    super(message, 429, errorCode, [], params);
  }
}

module.exports = {
  AppError,
  BadRequestError,
  NotFoundError,
  UnprocessableError,
  UnauthorizedError,
  ForbiddenError,
  ConflictError,
  TooManyRequestsError,
};

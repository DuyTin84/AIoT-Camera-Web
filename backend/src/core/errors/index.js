const {
  ERROR_CODES,
} = require("../../constants/messages/error-codes.constants.js");

class AppError extends Error {
  constructor(message, statusCode, errorCode, errors = []) {
    super(message); //Bắt buộc gọi trong constructor của class con trước khi dùng this; gán this.message cho lỗi.

    this.name = this.constructor.name; //Gán tên class con cho thuộc tính name của lỗi (ví dụ: "BadRequestError", "NotFoundError")
    this.statusCode = statusCode; //Mã HTTP (ví dụ 400, 404, 422)
    this.errorCode = errorCode; //Mã lỗi chuẩn hóa từ ERROR_CODES (ví dụ "BAD_REQUEST", "NOT_FOUND")
    this.errors = errors; //errors = []: Mặc định là mảng rỗng, dùng khi cần trả kèm danh sách chi tiết từng trường bị lỗi
  }
}

class BadRequestError extends AppError {
  constructor(message = "Bad Request") {
    //Gán giá trị mặc định cho message nếu không được truyền vào
    super(message, 400, ERROR_CODES.BAD_REQUEST); //Goi constructor của class cha AppError với các tham số: message, statusCode, errorCode
  }
}
class UnauthorizedError extends AppError {
  constructor(message = "Unauthorized") {
    super(message, 401, ERROR_CODES.UNAUTHORIZED);
  }
}

class ForbiddenError extends AppError {
  constructor(message = "Forbidden") {
    super(message, 403, ERROR_CODES.FORBIDDEN);
  }
}

class NotFoundError extends AppError {
  constructor(message = "Resource not found") {
    super(message, 404, ERROR_CODES.NOT_FOUND);
  }
}

class ConflictError extends AppError {
  constructor(message = "Resource already exists") {
    super(message, 409, ERROR_CODES.CONFLICT);
  }
}
class UnprocessableError extends AppError {
  constructor(errors = []) {
    super("Validation failed", 422, ERROR_CODES.VALIDATION_FAILED, errors);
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
};

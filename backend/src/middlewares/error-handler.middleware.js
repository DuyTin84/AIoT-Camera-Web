const { AppError } = require("../core/errors/index.js");

const {
  ERROR_CODES,
} = require("../constants/messages/error-codes.constants.js");

function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }
  //Cac giá trị mặc định (khi gặp lỗi hệ thống bất ngờ)
  let statusCode = 500;
  let message = "Internal Server Error";
  let errorCode = ERROR_CODES.INTERNAL_SERVER_ERROR;
  let errors = [];
  let params = {};

  if (error instanceof AppError) {
    statusCode = error.statusCode;
    message = error.message;
    errorCode = error.errorCode;
    errors = error.errors || [];
    params = error.params || {};
  } else if (error.type === "entity.parse.failed") {
    //client gửi body JSON bị sai cú pháp
    statusCode = 400;
    message = "Invalid JSON payload";
    errorCode = ERROR_CODES.BAD_REQUEST;
  }

  console.error("[API] Error:", {
    requestId: res.locals.requestId,
    statusCode,
    errorCode,
    errorName: error.name,
    message: error.message,
    stack: error.stack,
  });

  return res.status(statusCode).json({
    success: false,
    message,
    errorCode,
    params,
    errors,
    meta: {
      requestId: res.locals.requestId || null,
    },
  });
}

module.exports = errorHandler;

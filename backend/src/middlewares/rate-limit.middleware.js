const { rateLimit } = require("express-rate-limit");
const { TooManyRequestsError } = require("../core/errors/index.js");
const {
  ERROR_CODES,
} = require("../constants/messages/error-codes.constants.js");

function createRateLimiter({
  windowMs,
  limit,
  errorCode = ERROR_CODES.TOO_MANY_REQUESTS,
  message = "Too many requests, please try again later.",
  skipSuccessfulRequests = false,
}) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-7", // Trả kèm header RateLimit-* chuẩn
    legacyHeaders: false,
    skipSuccessfulRequests,
    handler: (req, res, next) => {
      next(new TooManyRequestsError(message, errorCode));
    },
  });
}

// 1. Giới hạn chung cho toàn bộ API: 200 request / 15 phút
const apiLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 phút
  limit: 200, // Giới hạn 200 request cho mỗi IP trong 15 phút
  errorCode: ERROR_CODES.TOO_MANY_REQUESTS,
  message: "Too many requests, please try again later",
});

// 2. Giới hạn riêng cho các route đăng nhập: 5 request / 15 phút
const loginLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 phút
  limit: 5, // Giới hạn 5 request cho mỗi IP trong 15 phút
  errorCode: ERROR_CODES.AUTH_TOO_MANY_LOGIN_ATTEMPTS,
  message: "Too many failed login attempts, please try again later",
  skipSuccessfulRequests: true, // Chỉ tính các request đăng nhập thất bại
});

module.exports = {
  apiLimiter,
  loginLimiter,
};

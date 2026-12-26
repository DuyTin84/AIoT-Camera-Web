const { UnauthorizedError } = require("../core/errors/index.js");
const {
  ERROR_CODES,
} = require("../constants/messages/error-codes.constants.js");
const authService = require("../modules/auth/services/auth.service.js");

// Middleware xác thực người dùng (chạy trước các route cần đăng nhập)
async function authenticate(req, res, next) {
  try {
    // 1. Lấy header Authorization (VD: "Bearer eyJhbGci...")
    const authHeader = req.headers.authorization || "";
    // Tách chuỗi theo dấu cách thành 2 phần: scheme = "Bearer", token = "eyJhbGci..."
    const [scheme, token] = authHeader.split(" ");

    // Kiểm tra đúng định dạng "Bearer <token>"
    if (scheme !== "Bearer" || !token) {
      throw new UnauthorizedError(
        "Missing or invalid Authorization header",
        ERROR_CODES.UNAUTHORIZED,
      );
    }

    // 2. Xác minh chữ ký và hạn sử dụng của Access Token (trả về payload đã giải mã)
    const payload = authService.verifyAccessToken(token);

    // 3. Kiểm tra phiên đăng nhập (sid = session ID, sub = user ID) còn hoạt động không
    await authService.assertActiveSession(payload.sid, payload.sub);

    // 4. Lấy thông tin user mới nhất từ DB (role, trạng thái, thông tin cá nhân...)
    const user = await authService.getCurrentUser(payload.sub);

    // 5. Gắn dữ liệu vào object req để các middleware/controller phía sau dùng lại
    req.auth = payload;
    req.sessionId = payload.sid;
    req.user = user;

    // 6. Mọi kiểm tra đều đạt -> cho phép request đi tiếp sang bước kế
    next();
  } catch (error) {
    // Bất kỳ lỗi nào ở bước 1–4 (throw hoặc Promise bị reject) đều rơi vào đây
    // Gọi next(error) để nhảy thẳng sang errorHandler trong app.js
    next(error);
  }
}

module.exports = authenticate;

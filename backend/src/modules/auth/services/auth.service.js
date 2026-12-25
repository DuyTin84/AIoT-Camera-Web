const crypto = require("node:crypto");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const env = require("../../../config/env.config.js");
const {
  UnauthorizedError,
  ForbiddenError,
} = require("../../../core/errors/index.js");
const User = require("../../user/models/user.model.js");
const Session = require("../models/session.model.js");
require("../../role/models/role.model.js");
require("../../permission/models/permission.model.js");

const {
  ERROR_CODES,
} = require("../../../constants/messages/error-codes.constants.js");

// Cấu hình populate lồng nhau: từ User -> lấy danh sách roleIds -> từ mỗi Role lấy danh sách permissionIds
const AUTH_USER_POPULATE = [
  {
    path: "roleIds",
    select: "code name permissionIds",
    populate: {
      path: "permissionIds",
      select: "code",
    },
  },
];

//Băm token bằng thuật toán SHA-256 thành chuỗi hex
function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

//Đổi thời hạn sống của refresh token từ ngày sang mili giây
function getRefreshMaxAgeMs() {
  return env.jwt.refreshExpiresDays * 24 * 60 * 60 * 1000; // days -> ms
}

//  Chuẩn hóa dữ liệu User trước khi trả về client.
// - Chuyển ObjectId sang string
// - Gộp toàn bộ mã quyền (permission.code) từ nhiều role và loại bỏ trùng lặp bằng Set
// - Loại bỏ các thông tin nhạy cảm (như passwordHash)
function formatUser(user) {
  const populatedRoles = (user.roleIds || []).filter(Boolean);

  const roles = populatedRoles.map((role) => ({
    id: role._id.toString(),
    code: role.code,
    name: role.name,
  }));

  const permissionSet = new Set();
  for (const role of populatedRoles) {
    for (const permission of role.permissionIds || []) {
      if (permission?.code) {
        permissionSet.add(permission.code);
      }
    }
  }

  return {
    id: user._id.toString(),
    username: user.username,
    fullName: user.fullName,
    isActive: user.isActive,
    roles,
    permissions: [...permissionSet],
    deviceIds: (user.deviceIds || []).map((id) => id.toString()),
    createdAt: user.createdAt,
  };
}

// Tạo Access Token (JWT thời hạn ngắn) gắn với userId và sessionId.
// Payload gồm: sub (userId), sid (sessionId), type ("access").
function signAccessToken(userId, sessionId) {
  if (!env.jwt.secret) {
    throw new Error("Missing JWT_SECRET in environment variables");
  }

  return jwt.sign(
    {
      sub: String(userId),
      sid: String(sessionId),
      type: "access",
    },
    env.jwt.secret,
    {
      expiresIn: env.jwt.expiresIn,
    },
  );
}

// Tạo Refresh Token (JWT thời hạn dài) gắn với userId, sessionId và mã định danh duy nhất (jti).
// jti đảm bảo mỗi lần ký sẽ ra một chuỗi token mới khác biệt hoàn toàn dù tạo trong cùng 1 giây.
function signRefreshToken(userId, sessionId) {
  if (!env.jwt.refreshSecret) {
    throw new Error("Missing JWT_REFRESH_SECRET in environment variables");
  }

  return jwt.sign(
    {
      sub: String(userId),
      sid: String(sessionId),
      jti: crypto.randomUUID(),
      type: "refresh",
    },
    env.jwt.refreshSecret,
    {
      expiresIn: `${env.jwt.refreshExpiresDays}d`,
    },
  );
}

// Giải mã và kiểm tra tính hợp lệ của Access Token.
// Đảm bảo đúng chữ ký secret, chưa hết hạn, đúng loại token là "access" và có sid.
function verifyAccessToken(token) {
  if (!env.jwt.secret) {
    throw new Error("Missing JWT_SECRET in environment variables");
  }

  try {
    const payload = jwt.verify(token, env.jwt.secret);
    // Chặn trường hợp đem Refresh Token hoặc token thiếu sessionId gửi như Access Token
    if (payload.type !== "access" || !payload.sid) {
      throw new UnauthorizedError(
        "Invalid token",
        ERROR_CODES.AUTH_TOKEN_INVALID,
      );
    }

    return payload;
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      throw error;
    }
    // Phân biệt riêng lỗi hết hạn để frontend biết đường gọi API refresh token
    if (error.name === "TokenExpiredError") {
      throw new UnauthorizedError(
        "Token has expired",
        ERROR_CODES.AUTH_TOKEN_EXPIRED,
      );
    }
    throw new UnauthorizedError(
      "Invalid token",
      ERROR_CODES.AUTH_TOKEN_INVALID,
    );
  }
}

// Giải mã và kiểm tra tính hợp lệ của Refresh Token.
// Tương tự verifyAccessToken nhưng dùng refreshSecret và bắt buộc type === "refresh".
function verifyRefreshToken(token) {
  if (!env.jwt.refreshSecret) {
    throw new Error("Missing JWT_REFRESH_SECRET in environment variables");
  }

  try {
    const payload = jwt.verify(token, env.jwt.refreshSecret);
    // Chặn trường hợp đem Access Token hoặc token thiếu sessionId gửi như Refresh Token
    if (payload.type !== "refresh" || !payload.sid) {
      throw new UnauthorizedError(
        "Invalid refresh token",
        ERROR_CODES.AUTH_REFRESH_TOKEN_INVALID,
      );
    }
    return payload;
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      throw error;
    }
    if (error.name === "TokenExpiredError") {
      throw new UnauthorizedError(
        "Refresh token has expired",
        ERROR_CODES.AUTH_REFRESH_TOKEN_EXPIRED,
      );
    }
    throw new UnauthorizedError(
      "Invalid refresh token",
      ERROR_CODES.AUTH_REFRESH_TOKEN_INVALID,
    );
  }
}

// Kiểm tra xem phiên đăng nhập (Session) trong DB còn đang hoạt động hay không.
// Dùng trong auth middleware để đảm bảo token chưa bị logout/thu hồi từ server.
async function assertActiveSession(sessionId, userId) {
  if (!mongoose.Types.ObjectId.isValid(sessionId)) {
    throw new UnauthorizedError(
      "Invalid token",
      ERROR_CODES.AUTH_TOKEN_INVALID,
    );
  }

  // .lean() trả về plain JS object
  const session = await Session.findOne({
    _id: sessionId,
    userId,
  }).lean();

  if (!session || session.revokedAt) {
    throw new UnauthorizedError(
      "Session has been revoked",
      ERROR_CODES.AUTH_SESSION_REVOKED,
    );
  }

  if (new Date(session.expiresAt) <= new Date()) {
    throw new UnauthorizedError(
      "Session has expired",
      ERROR_CODES.AUTH_SESSION_EXPIRED,
    );
  }

  return session;
}
// Lấy thông tin chi tiết hiện tại của user (kèm roles & permissions mới nhất).
// Đồng thời chặn user đã bị xóa tài khoản (isActive = false).
async function getCurrentUser(userId) {
  const user = await User.findById(userId).populate(AUTH_USER_POPULATE);

  if (!user) {
    throw new UnauthorizedError(
      "User not found",
      ERROR_CODES.AUTH_USER_NOT_FOUND,
    );
  }

  if (!user.isActive) {
    throw new ForbiddenError(
      "User account is inactive",
      ERROR_CODES.AUTH_ACCOUNT_INACTIVE,
    );
  }
  return formatUser(user);
}

/**
 * Xử lý đăng nhập:
 * 1. Kiểm tra username, trạng thái hoạt động và mật khẩu
 * 2. Sinh sessionId mới + cặp Access/Refresh Token
 * 3. Lưu phiên đăng nhập vào collection Session (chỉ lưu hash của refreshToken)
 */
async function login({ username, password }, meta = {}) {
  // Chuẩn hóa username để tìm kiếm không phân biệt chữ hoa/thường và khoảng trắng thừa
  const normalizedUsername = username.trim().toLowerCase();

  // .select("+passwordHash") ép Mongoose lấy trường passwordHash (thường bị ẩn bằng select: false)
  const user = await User.findOne({ username: normalizedUsername })
    .select("+passwordHash")
    .populate(AUTH_USER_POPULATE);

  if (!user) {
    throw new UnauthorizedError(
      "Invalid username or password",
      ERROR_CODES.AUTH_INVALID_CREDENTIALS,
    );
  }

  if (!user.isActive) {
    throw new ForbiddenError(
      "User account is inactive",
      ERROR_CODES.AUTH_ACCOUNT_INACTIVE,
    );
  }

  //Kiểm tra mật khẩu có khớp với hash trong DB hay không (bcrypt.compare trả về true/false)
  const isPasswordMatch = await bcrypt.compare(password, user.passwordHash);

  if (!isPasswordMatch) {
    throw new UnauthorizedError(
      "Invalid username or password",
      ERROR_CODES.AUTH_INVALID_CREDENTIALS,
    );
  }

  // Tạo trước sessionId để nhúng vào JWT và làm _id của Session document
  const sessionId = new mongoose.Types.ObjectId();
  const accessToken = signAccessToken(user._id, sessionId);
  const refreshToken = signRefreshToken(user._id, sessionId);
  const expiresAt = new Date(Date.now() + getRefreshMaxAgeMs());

  await Session.create({
    _id: sessionId,
    userId: user._id,
    refreshTokenHash: hashToken(refreshToken),
    expiresAt,
    userAgent: meta.userAgent || "",
    ipAddress: meta.ipAddress || "",
    lastUsedAt: new Date(),
  });

  return {
    accessToken,
    refreshToken,
    tokenType: "Bearer",
    expiresIn: env.jwt.expiresIn,
    user: formatUser(user),
  };
}

/**
 * Cấp lại cặp token mới từ Refresh Token cũ (Refresh Token Rotation).
 * Có cơ chế bảo vệ chống đánh cắp token: nếu token gửi lên không khớp hash trong DB,
 * toàn bộ session đó sẽ bị thu hồi ngay lập tức.
 */
async function refreshSession(refreshToken, meta = {}) {
  if (!refreshToken) {
    throw new UnauthorizedError(
      "Refresh token is missing",
      ERROR_CODES.AUTH_REFRESH_TOKEN_MISSING,
    );
  }

  const payload = verifyRefreshToken(refreshToken);

  const session = await Session.findOne({
    _id: payload.sid,
    userId: payload.sub,
  });

  if (!session || session.revokedAt) {
    throw new UnauthorizedError(
      "Session has been revoked",
      ERROR_CODES.AUTH_SESSION_REVOKED,
    );
  }

  if (session.expiresAt <= new Date()) {
    throw new UnauthorizedError(
      "Session has expired",
      ERROR_CODES.AUTH_SESSION_EXPIRED,
    );
  }

  // Phát hiện Refresh Token cũ bị dùng lại (hoặc bị giả mạo) -> khóa session ngay để bảo vệ tài khoản
  if (session.refreshTokenHash !== hashToken(refreshToken)) {
    session.revokedAt = new Date();
    await session.save();
    throw new UnauthorizedError(
      "Invalid refresh token",
      ERROR_CODES.AUTH_REFRESH_TOKEN_INVALID,
    );
  }

  const user = await getCurrentUser(payload.sub);

  // Xoay vòng token: phát hành cả access token mới lẫn refresh token mới
  const newAccessToken = signAccessToken(payload.sub, session._id);
  const newRefreshToken = signRefreshToken(payload.sub, session._id);

  session.refreshTokenHash = hashToken(newRefreshToken);
  // Cập nhật thời hạn sống mới cho phiên đăng nhập
  session.expiresAt = new Date(Date.now() + getRefreshMaxAgeMs());
  session.lastUsedAt = new Date();
  if (meta.userAgent) session.userAgent = meta.userAgent;
  if (meta.ipAddress) session.ipAddress = meta.ipAddress;
  await session.save();

  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
    tokenType: "Bearer",
    expiresIn: env.jwt.expiresIn,
    user,
  };
}

// Đăng xuất thiết bị hiện tại bằng cách đánh dấu revokedAt cho Session.
// Ưu tiên thu hồi theo refreshToken; nếu không có thì thử lấy sid từ accessToken (kể cả đã hết hạn).
async function logout({ refreshToken, accessToken } = {}) {
  const now = new Date();

  if (refreshToken) {
    await Session.updateOne(
      { refreshTokenHash: hashToken(refreshToken), revokedAt: null },
      { $set: { revokedAt: now } },
    );
    return;
  }

  if (accessToken && env.jwt.secret) {
    try {
      // ignoreExpiration: true để user vẫn đăng xuất được ngay cả khi accessToken đã hết hạn
      const payload = jwt.verify(accessToken, env.jwt.secret, {
        ignoreExpiration: true,
      });
      if (payload?.sid && mongoose.Types.ObjectId.isValid(payload.sid)) {
        await Session.updateOne(
          { _id: payload.sid, revokedAt: null },
          { $set: { revokedAt: now } },
        );
      }
    } catch (error) {
      //Bỏ qua lỗi nếu accessToken không hợp lệ, vì mục tiêu là đăng xuất người dùng
    }
  }
}

// Đăng xuất khỏi tất cả các thiết bị của một user (ví dụ khi đổi mật khẩu hoặc bị nghi lộ tài khoản).
async function revokeAllUserSessions(userId) {
  await Session.updateMany(
    { userId, revokedAt: null },
    { $set: { revokedAt: new Date() } },
  );
}

module.exports = {
  getRefreshMaxAgeMs,
  login,
  refreshSession,
  logout,
  verifyAccessToken,
  assertActiveSession,
  getCurrentUser,
  revokeAllUserSessions,
};

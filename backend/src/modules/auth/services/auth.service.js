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

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function getRefreshMaxAgeMs() {
  return env.jwt.refreshExpiresDays * 24 * 60 * 60 * 1000; // days -> ms
}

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

function verifyAccessToken(token) {
  if (!env.jwt.secret) {
    throw new Error("Missing JWT_SECRET in environment variables");
  }

  try {
    const payload = jwt.verify(token, env.jwt.secret);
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

function verifyRefreshToken(token) {
  if (!env.jwt.refreshSecret) {
    throw new Error("Missing JWT_REFRESH_SECRET in environment variables");
  }

  try {
    const payload = jwt.verify(token, env.jwt.refreshSecret);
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

async function assertActiveSession(sessionId, userId) {
  if (!mongoose.Types.ObjectId.isValid(sessionId)) {
    throw new UnauthorizedError(
      "Invalid token",
      ERROR_CODES.AUTH_TOKEN_INVALID,
    );
  }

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

async function login({ username, password }, meta = {}) {
  const normalizedUsername = username.trim().toLowerCase();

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

  const isPasswordMatch = await bcrypt.compare(password, user.passwordHash);

  if (!isPasswordMatch) {
    throw new UnauthorizedError(
      "Invalid username or password",
      ERROR_CODES.AUTH_INVALID_CREDENTIALS,
    );
  }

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

  if (session.refreshTokenHash !== hashToken(refreshToken)) {
    session.revokedAt = new Date();
    await session.save();
    throw new UnauthorizedError(
      "Invalid refresh token",
      ERROR_CODES.AUTH_REFRESH_TOKEN_INVALID,
    );
  }

  const user = await getCurrentUser(payload.sub);

  const newAccessToken = signAccessToken(payload.sub, session._id);
  const newRefreshToken = signRefreshToken(payload.sub, session._id);

  session.refreshTokenHash = hashToken(newRefreshToken);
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

async function revokeAllUserSessions(userId) {
  await Session.updateMany(
    { userId, revokedAt: null },
    { $set: { revokedAt: new Date() } },
  );
}

// async function getCurrentUser(userId) {
//   const user = await User.findById(userId).populate(AUTH_USER_POPULATE);

//   if (!user) {
//     throw new UnauthorizedError(
//       "User not found",
//       ERROR_CODES.AUTH_USER_NOT_FOUND,
//     );
//   }

//   if (!user.isActive) {
//     throw new ForbiddenError(
//       "User account is inactive",
//       ERROR_CODES.AUTH_ACCOUNT_INACTIVE,
//     );
//   }

//   return formatUser(user);
// }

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

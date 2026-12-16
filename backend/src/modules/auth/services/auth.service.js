const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const env = require("../../../config/env.config.js");
const {
  UnauthorizedError,
  ForbiddenError,
} = require("../../../core/errors/index.js");
const User = require("../../user/models/user.model.js");

function formatUser(user) {
  return {
    id: user._id.toString(),
    username: user.username,
    fullName: user.fullName,
    isActive: user.isActive,
    createdAt: user.createdAt,
  };
}

function signAccessToken(user) {
  if (!env.jwt.secret) {
    throw new Error("Missing JWT secret in environment variables");
  }

  return jwt.sign(
    {
      sub: user._id.toString(),
    },
    env.jwt.secret,
    {
      expiresIn: env.jwt.expiresIn,
    },
  );
}

function verifyAccessToken(token) {
  if (!env.jwt.secret) {
    throw new Error("Missing JWT secret in environment variables");
  }

  try {
    return jwt.verify(token, env.jwt.secret);
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      throw new UnauthorizedError("Token has expired");
    }
    throw new UnauthorizedError("Invalid token");
  }
}

async function login({ username, password }) {
  const normalizedUsername = username.trim().toLowerCase();

  const user = await User.findOne({ username: normalizedUsername }).select(
    "+passwordHash",
  );

  if (!user) {
    throw new UnauthorizedError("Invalid username or password");
  }

  if (!user.isActive) {
    throw new ForbiddenError("User account is inactive");
  }

  const isPasswordMatch = await bcrypt.compare(password, user.passwordHash);

  if (!isPasswordMatch) {
    throw new UnauthorizedError("Invalid username or password");
  }

  const accessToken = signAccessToken(user);

  return {
    accessToken,
    tokenType: "Bearer",
    expiresIn: env.jwt.expiresIn,
    user: formatUser(user),
  };
}

async function getCurrentUser(userId) {
  const user = await User.findById(userId);

  if (!user) {
    throw new UnauthorizedError("User not found");
  }

  if (!user.isActive) {
    throw new ForbiddenError("User account is inactive");
  }

  return formatUser(user);
}

module.exports = {
  login,
  verifyAccessToken,
  getCurrentUser,
};

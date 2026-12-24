const env = require("../../../config/env.config.js");
const authService = require("../services/auth.service.js");
const { success } = require("../../../core/response/api-response.helper.js");

const REFRESH_COOKIE_NAME = "refreshToken";

function getCookieBaseOptions() {
  return {
    httpOnly: true,
    secure: env.cookie.secure,
    sameSite: env.cookie.sameSite,
    path: "/api/auth",
  };
}

function getClientMeta(req) {
  return {
    userAgent: req.get("user-agent") || "",
    ipAddress: req.ip || "",
  };
}

async function login(req, res, next) {
  try {
    const { refreshToken, ...publicData } = await authService.login(
      req.validated.body,
      getClientMeta(req),
    );

    res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
      ...getCookieBaseOptions(),
      maxAge: authService.getRefreshMaxAgeMs(),
    });

    return success(res, publicData, "Login successful");
  } catch (error) {
    next(error);
  }
}

async function refresh(req, res, next) {
  try {
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];
    const { refreshToken: newRefreshToken, ...publicData } =
      await authService.refreshSession(refreshToken, getClientMeta(req));

    res.cookie(REFRESH_COOKIE_NAME, newRefreshToken, {
      ...getCookieBaseOptions(),
      maxAge: authService.getRefreshMaxAgeMs(),
    });

    return success(res, publicData, "Refresh token successfully");
  } catch (error) {
    res.clearCookie(REFRESH_COOKIE_NAME, getCookieBaseOptions());
    next(error);
  }
}

async function logout(req, res, next) {
  try {
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];
    const authHeader = req.headers.authorization || "";
    const [scheme, accessToken] = authHeader.split(" ");

    await authService.logout({
      refreshToken,
      accessToken: scheme === "Bearer" ? accessToken : "",
    });

    res.clearCookie(REFRESH_COOKIE_NAME, getCookieBaseOptions());
    return success(res, null, "Logout successful");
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
  refresh,
  logout,
  me,
};

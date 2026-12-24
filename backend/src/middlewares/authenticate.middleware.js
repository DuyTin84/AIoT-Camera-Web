const { UnauthorizedError } = require("../core/errors/index.js");
const {
  ERROR_CODES,
} = require("../constants/messages/error-codes.constants.js");
const authService = require("../modules/auth/services/auth.service.js");

async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization || "";
    const [scheme, token] = authHeader.split(" ");

    if (scheme !== "Bearer" || !token) {
      throw new UnauthorizedError(
        "Missing or invalid Authorization header",
        ERROR_CODES.UNAUTHORIZED,
      );
    }

    const payload = authService.verifyAccessToken(token);
    await authService.assertActiveSession(payload.sid, payload.sub);
    const user = await authService.getCurrentUser(payload.sub);

    req.auth = payload;
    req.sessionId = payload.sid;
    req.user = user;

    next();
  } catch (error) {
    next(error);
  }
}

module.exports = authenticate;

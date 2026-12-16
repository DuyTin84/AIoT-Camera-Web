const { UnauthorizedError } = require("../core/errors/index.js");
const authService = require("../modules/auth/services/auth.service.js");

async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization || "";
    const [scheme, token] = authHeader.split(" ");

    if (scheme !== "Bearer" || !token) {
      throw new UnauthorizedError("Missing or invalid Authorization header");
    }

    const payload = authService.verifyAccessToken(token);
    console.log("Authenticated user payload:", payload);
    const user = await authService.getCurrentUser(payload.sub);

    req.auth = payload;
    req.user = user;

    next();
  } catch (error) {
    next(error);
  }
}

module.exports = authenticate;

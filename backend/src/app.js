const express = require("express");

const cookieParser = require("cookie-parser");

const requestId = require("./middlewares/request-id.middleware.js");

const errorHandler = require("./middlewares/error-handler.middleware.js");

const deviceRouter = require("./modules/device/routers/device.router.js");

const authRouter = require("./modules/auth/routers/auth.router.js");

const userRouter = require("./modules/user/routers/user.router.js");

const roleRouter = require("./modules/role/routers/role.router.js");

const permissionRouter = require("./modules/permission/routers/permission.router.js");

const { apiLimiter } = require("./middlewares/rate-limit.middleware.js");

const { NotFoundError } = require("./core/errors/index.js");

const app = express();
//app.set("trust proxy", 1);
//1. Middleware dung chung cho tat ca cac route
app.use(requestId);
app.use(express.json());
app.use(cookieParser());
app.use("/api", apiLimiter); // Giới hạn số lượng request cho tất cả các route bắt đầu bằng /api

//2. Dang ky cac router
app.use("/api/devices", deviceRouter);
app.use("/api/auth", authRouter);
app.use("/api/users", userRouter);
app.use("/api/roles", roleRouter);
app.use("/api/permissions", permissionRouter);

//3. Xử lý URL không tồn tại
app.use((req, res, next) => {
  next(new NotFoundError("Route not found"));
});

// 4. Xử lý lỗi tập trung
app.use(errorHandler);

module.exports = app;

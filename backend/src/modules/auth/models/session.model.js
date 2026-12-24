const mongoose = require("mongoose");

const sessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true, //Tạo index để tìm hoặc thu hồi nhanh toàn bộ phiên của 1 user
    },
    refreshTokenHash: {
      type: String,
      required: true,
      unique: true,
    },
    //Thời điểm phiên đăng nhập hết hạn
    expiresAt: {
      type: Date,
      required: true,
    },
    // Thời điểm phiên bị thu hồi (null = chưa bị thu hồi; có Date = đã logout/bị khóa)
    revokedAt: {
      type: Date,
      default: null,
    },
    //Thông tin trình duyệt/thiết bị gửi request
    userAgent: {
      type: String,
      default: "",
    },
    //Địa chỉ IP khi đăng nhập hoặc lần gần nhất làm mới phiên
    ipAddress: {
      type: String,
      default: "",
    },
    // Lần gần nhất phiên được dùng (truyền Date.now không có () để lấy đúng lúc tạo bản ghi)
    lastUsedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    collection: "sessions",
  },
);

// TTL index: MongoDB tự động xóa bản ghi khi thời gian hiện tại vượt qua expiresAt + 0 giây
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const Session = mongoose.model("Session", sessionSchema);

module.exports = Session;

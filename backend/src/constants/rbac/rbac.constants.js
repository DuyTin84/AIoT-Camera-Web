const PERMISSIONS = {
  DEVICE_READ: "device:read",

  USER_READ: "user:read",
  USER_CREATE: "user:create",
  USER_UPDATE: "user:update",
  USER_DELETE: "user:delete",

  ROLE_READ: "role:read",
  ROLE_CREATE: "role:create",
  ROLE_UPDATE: "role:update",
  ROLE_DELETE: "role:delete",

  PERMISSION_READ: "permission:read",
  PERMISSION_CREATE: "permission:create",
  PERMISSION_UPDATE: "permission:update",
  PERMISSION_DELETE: "permission:delete",
};

const DEFAULT_PERMISSIONS = [
  {
    code: PERMISSIONS.DEVICE_READ,
    name: "Xem Camera",
    description: "Xem danh sách, chi tiết và lịch sử telemetry của camera",
  },

  {
    code: PERMISSIONS.USER_READ,
    name: "Xem người dùng",
    description: "Xem danh sách và chi tiết người dùng",
  },
  {
    code: PERMISSIONS.USER_CREATE,
    name: "Tạo người dùng",
    description: "Thêm người dùng mới vào hệ thống",
  },
  {
    code: PERMISSIONS.USER_UPDATE,
    name: "Cập nhật người dùng",
    description: "Chỉnh sửa thông tin, vai trò và camera của người dùng",
  },
  {
    code: PERMISSIONS.USER_DELETE,
    name: "Xóa người dùng",
    description: "Xóa tài khoản người dùng khỏi hệ thống",
  },

  {
    code: PERMISSIONS.ROLE_READ,
    name: "Xem vai trò",
    description: "Xem danh sách và chi tiết vai trò",
  },
  {
    code: PERMISSIONS.ROLE_CREATE,
    name: "Tạo vai trò",
    description: "Thêm vai trò mới",
  },
  {
    code: PERMISSIONS.ROLE_UPDATE,
    name: "Cập nhật vai trò",
    description: "Chỉnh sửa thông tin và gán quyền cho vai trò",
  },
  {
    code: PERMISSIONS.ROLE_DELETE,
    name: "Xóa vai trò",
    description: "Xóa vai trò khỏi hệ thống",
  },

  {
    code: PERMISSIONS.PERMISSION_READ,
    name: "Xem quyền",
    description: "Xem danh sách và chi tiết quyền",
  },
  {
    code: PERMISSIONS.PERMISSION_CREATE,
    name: "Tạo quyền",
    description: "Thêm quyền mới",
  },
  {
    code: PERMISSIONS.PERMISSION_UPDATE,
    name: "Cập nhật quyền",
    description: "Chỉnh sửa thông tin quyền",
  },
  {
    code: PERMISSIONS.PERMISSION_DELETE,
    name: "Xóa quyền",
    description: "Xóa quyền khỏi hệ thống",
  },
];

module.exports = { PERMISSIONS, DEFAULT_PERMISSIONS };

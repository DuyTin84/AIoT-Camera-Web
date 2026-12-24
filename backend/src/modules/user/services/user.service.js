const bcrypt = require("bcryptjs");

const {
  BadRequestError,
  ConflictError,
  NotFoundError,
} = require("../../../core/errors/index.js");

const User = require("../models/user.model.js");
const Role = require("../../role/models/role.model.js");
const Device = require("../../device/models/device.model.js");

const {
  ERROR_CODES,
} = require("../../../constants/messages/error-codes.constants.js");

const {
  revokeAllUserSessions,
} = require("../../auth/services/auth.service.js");

const SALT_ROUNDS = 10;

const USER_POPULATE = [
  { path: "roleIds", select: "code name" },
  { path: "deviceIds", select: "cameraCode name" },
];

function normalizeIds(ids = []) {
  return [...new Set(ids.map((id) => String(id)))];
}

async function validateRoleIds(roleIds = []) {
  const uniqueIds = normalizeIds(roleIds);

  if (uniqueIds.length === 0) {
    return [];
  }

  const count = await Role.countDocuments({ _id: { $in: uniqueIds } });

  if (count !== uniqueIds.length) {
    throw new BadRequestError(
      "One or more roles do not exist",
      ERROR_CODES.ROLE_IDS_INVALID,
    );
  }

  return uniqueIds;
}

async function validateDeviceIds(deviceIds = []) {
  const uniqueIds = normalizeIds(deviceIds);

  if (uniqueIds.length === 0) {
    return [];
  }

  const count = await Device.countDocuments({ _id: { $in: uniqueIds } });

  if (count !== uniqueIds.length) {
    throw new BadRequestError(
      "One or more devices do not exist",
      ERROR_CODES.DEVICE_IDS_INVALID,
    );
  }

  return uniqueIds;
}

//Chuan hoa du lieu user tra ve cho client
function formatUser(user) {
  const roles = (user.roleIds || []).filter(Boolean).map((role) =>
    typeof role === "object" && role._id
      ? {
          id: role._id.toString(),
          code: role.code,
          name: role.name,
        }
      : { id: role.toString() },
  );

  const devices = (user.deviceIds || []).filter(Boolean).map((device) =>
    typeof device === "object" && device._id
      ? {
          id: device._id.toString(),
          cameraCode: device.cameraCode,
          name: device.name,
        }
      : { id: device.toString() },
  );

  return {
    id: user._id.toString(),
    username: user.username,
    fullName: user.fullName,
    isActive: user.isActive,
    roleIds: roles.map((item) => item.id),
    roles,
    deviceIds: devices.map((item) => item.id),
    devices,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

//Lay danh sach user, sap xep theo createdAt giam dan
async function listUsers() {
  const users = await User.find()
    .populate(USER_POPULATE)
    .sort({ createdAt: -1 });
  return users.map(formatUser);
}

//Lay thong tin user theo id; neu khong tim thay user, throw NotFoundError
async function getUserById(id) {
  const user = await User.findById(id).populate(USER_POPULATE);

  if (!user) {
    throw new NotFoundError(
      `User with id ${id} not found`,
      ERROR_CODES.USER_NOT_FOUND,
    );
  }

  return formatUser(user);
}

//Tao user moi; neu username da ton tai, throw ConflictError
async function createUser({
  username,
  password,
  fullName = "",
  isActive = true,
  roleIds = [],
  deviceIds = [],
}) {
  const existing = await User.findOne({ username });

  if (existing) {
    throw new ConflictError(
      `Username ${username} already exists`,
      ERROR_CODES.USER_USERNAME_EXISTS,
      { username },
    );
  }

  const [validRoleIds, validDeviceIds, passwordHash] = await Promise.all([
    validateRoleIds(roleIds),
    validateDeviceIds(deviceIds),
    bcrypt.hash(password, SALT_ROUNDS),
  ]);

  const user = await User.create({
    username,
    passwordHash,
    fullName,
    isActive,
    roleIds: validRoleIds,
    deviceIds: validDeviceIds,
  });

  await user.populate(USER_POPULATE);

  return formatUser(user);
}

//Cap nhat thong tin user; neu khong tim thay user, throw NotFoundError; neu username da ton tai, throw ConflictError; neu user dang cap nhat la chinh minh va co isActive=false, throw BadRequestError
async function updateUser(id, payload, currentUserId) {
  const user = await User.findById(id);

  if (!user) {
    throw new NotFoundError(
      `User with id ${id} not found`,
      ERROR_CODES.USER_NOT_FOUND,
    );
  }

  if (String(id) === String(currentUserId) && payload.isActive === false) {
    throw new BadRequestError(
      "You cannot disable your own account",
      ERROR_CODES.USER_CANNOT_DISABLE_SELF,
    );
  }

  if (payload.username && payload.username !== user.username) {
    const existing = await User.findOne({
      username: payload.username,
      _id: { $ne: id },
    });

    if (existing) {
      throw new ConflictError(
        `Username ${payload.username} already exists`,
        ERROR_CODES.USER_USERNAME_EXISTS,
        { username: payload.username },
      );
    }

    user.username = payload.username;
  }

  if (payload.password) {
    user.passwordHash = await bcrypt.hash(payload.password, SALT_ROUNDS);
  }

  if (payload.fullName !== undefined) {
    user.fullName = payload.fullName;
  }

  if (payload.isActive !== undefined) {
    user.isActive = payload.isActive;
  }

  if (payload.roleIds !== undefined) {
    user.roleIds = await validateRoleIds(payload.roleIds);
  }

  if (payload.deviceIds !== undefined) {
    user.deviceIds = await validateDeviceIds(payload.deviceIds);
  }

  await user.save();
  if (payload.isActive === false || payload.password) {
    await revokeAllUserSessions(id);
  }
  await user.populate(USER_POPULATE);

  return formatUser(user);
}

//Xoa user; neu khong tim thay user, throw NotFoundError; neu user dang xoa la chinh minh, throw BadRequestError
async function deleteUser(id, currentUserId) {
  if (String(id) === String(currentUserId)) {
    throw new BadRequestError(
      "You cannot delete your own account",
      ERROR_CODES.USER_CANNOT_DELETE_SELF,
    );
  }

  const user = await User.findByIdAndDelete(id).populate(USER_POPULATE);

  if (!user) {
    throw new NotFoundError(
      `User with id ${id} not found`,
      ERROR_CODES.USER_NOT_FOUND,
    );
  }

  await revokeAllUserSessions(id);
  return formatUser(user);
}

module.exports = {
  listUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
};

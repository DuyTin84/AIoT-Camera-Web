const bcrypt = require("bcryptjs");

const {
  BadRequestError,
  ConflictError,
  NotFoundError,
} = require("../../../core/errors/index.js");

const User = require("../models/user.model.js");

const SALT_ROUNDS = 10;

//Chuan hoa du lieu user tra ve cho client
function formatUser(user) {
  return {
    id: user._id.toString(),
    username: user.username,
    fullName: user.fullName,
    isActive: user.isActive,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

//Lay danh sach user, sap xep theo createdAt giam dan
async function listUsers() {
  const users = await User.find().sort({ createdAt: -1 });
  return users.map(formatUser);
}

//Lay thong tin user theo id; neu khong tim thay user, throw NotFoundError
async function getUserById(id) {
  const user = await User.findById(id);

  if (!user) {
    throw new NotFoundError(`User with id ${id} not found`);
  }

  return formatUser(user);
}

//Tao user moi; neu username da ton tai, throw ConflictError
async function createUser({
  username,
  password,
  fullName = "",
  isActive = true,
}) {
  const existing = await User.findOne({ username });

  if (existing) {
    throw new ConflictError(`Username ${username} already exists`);
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const user = await User.create({
    username,
    passwordHash,
    fullName,
    isActive,
  });

  return formatUser(user);
}

//Cap nhat thong tin user; neu khong tim thay user, throw NotFoundError; neu username da ton tai, throw ConflictError; neu user dang cap nhat la chinh minh va co isActive=false, throw BadRequestError
async function updateUser(id, payload, currentUserId) {
  const user = await User.findById(id);

  if (!user) {
    throw new NotFoundError(`User with id ${id} not found`);
  }

  if (String(id) === String(currentUserId) && payload.isActive === false) {
    throw new BadRequestError("You cannot disable your own account");
  }

  if (payload.username && payload.username !== user.username) {
    const existing = await User.findOne({
      username: payload.username,
      _id: { $ne: id },
    });

    if (existing) {
      throw new ConflictError(`Username ${payload.username} already exists`);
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

  await user.save();

  return formatUser(user);
}

//Xoa user; neu khong tim thay user, throw NotFoundError; neu user dang xoa la chinh minh, throw BadRequestError
async function deleteUser(id, currentUserId) {
  if (String(id) === String(currentUserId)) {
    throw new BadRequestError("You cannot delete your own account");
  }

  const user = await User.findByIdAndDelete(id);

  if (!user) {
    throw new NotFoundError(`User with id ${id} not found`);
  }

  return formatUser(user);
}

module.exports = {
  listUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
};

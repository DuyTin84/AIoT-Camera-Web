const {
  BadRequestError,
  ConflictError,
  NotFoundError,
} = require("../../../core/errors/index.js");
const Role = require("../models/role.model.js");
const Permission = require("../../permission/models/permission.model.js");
const User = require("../../user/models/user.model.js");

const {
  ERROR_CODES,
} = require("../../../constants/messages/error-codes.constants.js");

function normalizeIds(ids = []) {
  return [...new Set(ids.map((id) => String(id)))]; //...new Set() để loại bỏ các giá trị trùng lặp trong mảng ids, sau đó sử dụng map để chuyển đổi từng giá trị thành chuỗi và cuối cùng tạo một mảng mới từ Set đã loại bỏ trùng lặp.
}

async function validatePermissionIds(permissionIds = []) {
  const uniqueIds = normalizeIds(permissionIds);

  if (uniqueIds.length === 0) {
    return [];
  }

  const count = await Permission.countDocuments({ _id: { $in: uniqueIds } });

  if (count !== uniqueIds.length) {
    throw new BadRequestError(
      "One or more permissionIds do not exist",
      ERROR_CODES.PERMISSION_IDS_INVALID,
    );
  }

  return uniqueIds;
}

function formatRole(role) {
  const permissions = (role.permissionIds || [])
    .filter(Boolean)
    .map((permission) =>
      typeof permission === "object" && permission._id
        ? {
            id: permission._id.toString(),
            code: permission.code,
            name: permission.name,
          }
        : {
            id: permission.toString(),
          },
    );

  return {
    id: role._id.toString(),
    code: role.code,
    name: role.name,
    description: role.description,
    permissionIds: permissions.map((item) => item.id),
    permissions,
    createdAt: role.createdAt,
    updatedAt: role.updatedAt,
  };
}

async function listRoles() {
  const roles = await Role.find()
    .populate("permissionIds", "code name")
    .sort({ createdAt: -1 });
  return roles.map(formatRole);
}

async function getRoleById(id) {
  const role = await Role.findById(id).populate("permissionIds", "code name");

  if (!role) {
    throw new NotFoundError(
      `Role with id ${id} not found`,
      ERROR_CODES.ROLE_NOT_FOUND,
    );
  }

  return formatRole(role);
}

async function createRole({
  code,
  name,
  description = "",
  permissionIds = [],
}) {
  const existing = await Role.findOne({ code });

  if (existing) {
    throw new ConflictError(
      `Role with code ${code} already exists`,
      ERROR_CODES.ROLE_CODE_EXISTS,
      { code },
    );
  }

  const validatedPermissionIds = await validatePermissionIds(permissionIds);
  const role = await Role.create({
    code,
    name,
    description,
    permissionIds: validatedPermissionIds,
  });

  await role.populate("permissionIds", "code name");

  return formatRole(role);
}

async function updateRole(id, payload) {
  const role = await Role.findById(id);

  if (!role) {
    throw new NotFoundError(
      `Role with id ${id} not found`,
      ERROR_CODES.ROLE_NOT_FOUND,
    );
  }

  if (payload.code && payload.code !== role.code) {
    //Nếu payload.code được cung cấp và khác với code hiện tại của role, kiểm tra xem code mới đã tồn tại chưa
    const existing = await Role.findOne({
      code: payload.code,
      _id: { $ne: id },
    });

    if (existing) {
      throw new ConflictError(
        `Role with code ${payload.code} already exists`,
        ERROR_CODES.ROLE_CODE_EXISTS,
        { code: payload.code },
      );
    }

    role.code = payload.code;
  }

  if (payload.name !== undefined) {
    role.name = payload.name;
  }

  if (payload.description !== undefined) {
    role.description = payload.description;
  }

  if (payload.permissionIds !== undefined) {
    role.permissionIds = await validatePermissionIds(payload.permissionIds);
  }

  await role.save();
  await role.populate("permissionIds", "code name");

  return formatRole(role);
}

async function deleteRole(id) {
  const role = await Role.findByIdAndDelete(id).populate(
    "permissionIds",
    "code name",
  );

  if (!role) {
    throw new NotFoundError(
      `Role with id ${id} not found`,
      ERROR_CODES.ROLE_NOT_FOUND,
    );
  }

  await User.updateMany({ roleIds: id }, { $pull: { roleIds: id } }); // Xóa roleId khỏi mảng roleIds của tất cả người dùng có roleId bị xóa

  return formatRole(role);
}

module.exports = {
  listRoles,
  getRoleById,
  createRole,
  updateRole,
  deleteRole,
};

const {
  ConflictError,
  NotFoundError,
} = require("../../../core/errors/index.js");
const Role = require("../../role/models/role.model.js");
const Permission = require("../models/permission.model.js");

const {
  ERROR_CODES,
} = require("../../../constants/messages/error-codes.constants.js");

function formatPermission(permission) {
  return {
    id: permission._id.toString(),
    code: permission.code,
    name: permission.name,
    description: permission.description,
    createdAt: permission.createdAt,
    updatedAt: permission.updatedAt,
  };
}

async function listPermissions() {
  const permissions = await Permission.find().sort({ createdAt: -1 });
  return permissions.map(formatPermission);
}

async function getPermissionById(id) {
  const permission = await Permission.findById(id);

  if (!permission) {
    throw new NotFoundError(
      `Permission with id ${id} not found`,
      ERROR_CODES.PERMISSION_NOT_FOUND,
    );
  }

  return formatPermission(permission);
}

async function createPermission({ code, name, description = "" }) {
  const existing = await Permission.findOne({ code });

  if (existing) {
    throw new ConflictError(
      `Permission with code ${code} already exists`,
      ERROR_CODES.PERMISSION_CODE_EXISTS,
      { code },
    );
  }

  const permission = await Permission.create({ code, name, description });

  return formatPermission(permission);
}

async function updatePermission(id, payload) {
  const permission = await Permission.findById(id);

  if (!permission) {
    throw new NotFoundError(
      `Permission with id ${id} not found`,
      ERROR_CODES.PERMISSION_NOT_FOUND,
    );
  }

  if (payload.code && payload.code !== permission.code) {
    const existing = await Permission.findOne({
      code: payload.code,
      _id: { $ne: id },
    });
    if (existing) {
      throw new ConflictError(
        `Permission with code ${payload.code} already exists`,
        ERROR_CODES.PERMISSION_CODE_EXISTS,
        { code: payload.code },
      );
    }

    permission.code = payload.code;
  }

  if (payload.name !== undefined) {
    permission.name = payload.name;
  }

  if (payload.description !== undefined) {
    permission.description = payload.description;
  }

  await permission.save();

  return formatPermission(permission);
}

async function deletePermission(id) {
  const permission = await Permission.findByIdAndDelete(id);

  if (!permission) {
    throw new NotFoundError(
      `Permission with id ${id} not found`,
      ERROR_CODES.PERMISSION_NOT_FOUND,
    );
  }

  await Role.updateMany(
    { permissionIds: id },
    { $pull: { permissionIds: id } },
  );

  return formatPermission(permission);
}

module.exports = {
  listPermissions,
  getPermissionById,
  createPermission,
  updatePermission,
  deletePermission,
};

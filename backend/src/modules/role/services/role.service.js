const {
  ConflictError,
  NotFoundError,
} = require("../../../core/errors/index.js");
const Role = require("../models/role.model.js");

function formatRole(role) {
  return {
    id: role._id.toString(),
    code: role.code,
    name: role.name,
    description: role.description,
    createdAt: role.createdAt,
    updatedAt: role.updatedAt,
  };
}

async function listRoles() {
  const roles = await Role.find().sort({ createdAt: -1 });
  return roles.map(formatRole);
}

async function getRoleById(id) {
  const role = await Role.findById(id);

  if (!role) {
    throw new NotFoundError(`Role with id ${id} not found`);
  }

  return formatRole(role);
}

async function createRole({ code, name, description = "" }) {
  const existing = await Role.findOne({ code });

  if (existing) {
    throw new ConflictError(`Role with code ${code} already exists`);
  }

  const role = await Role.create({ code, name, description });

  return formatRole(role);
}

async function updateRole(id, payload) {
  const role = await Role.findById(id);

  if (!role) {
    throw new NotFoundError(`Role with id ${id} not found`);
  }

  if (payload.code && payload.code !== role.code) {
    //Nếu payload.code được cung cấp và khác với code hiện tại của role, kiểm tra xem code mới đã tồn tại chưa
    const existing = await Role.findOne({
      code: payload.code,
      _id: { $ne: id },
    });

    if (existing) {
      throw new ConflictError(`Role with code ${payload.code} already exists`);
    }

    role.code = payload.code;
  }

  if (payload.name !== undefined) {
    role.name = payload.name;
  }

  if (payload.description !== undefined) {
    role.description = payload.description;
  }

  await role.save();

  return formatRole(role);
}

async function deleteRole(id) {
  const role = await Role.findByIdAndDelete(id);

  if (!role) {
    throw new NotFoundError(`Role with id ${id} not found`);
  }

  return formatRole(role);
}

module.exports = {
  listRoles,
  getRoleById,
  createRole,
  updateRole,
  deleteRole,
};

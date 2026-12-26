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

// Chuẩn hóa mảng ID: ép về chuỗi trước rồi mới loại bỏ phần tử trùng lặp
function normalizeIds(ids = []) {
  return [...new Set(ids.map((id) => String(id)))]; //...new Set() để loại bỏ các giá trị trùng lặp trong mảng ids, sau đó sử dụng map để chuyển đổi từng giá trị thành chuỗi và cuối cùng tạo một mảng mới từ Set đã loại bỏ trùng lặp.
}

// Kiểm tra danh sách permissionIds gửi lên có tồn tại đầy đủ trong DB không
async function validatePermissionIds(permissionIds = []) {
  const uniqueIds = normalizeIds(permissionIds);

  if (uniqueIds.length === 0) {
    return [];
  }

  // Đếm số document Permission có _id nằm trong mảng uniqueIds
  const count = await Permission.countDocuments({ _id: { $in: uniqueIds } });

  // Nếu số lượng tìm thấy trong DB ít hơn số lượng ID duy nhất -> có ít nhất 1 ID không tồn tại
  if (count !== uniqueIds.length) {
    throw new BadRequestError(
      "One or more permissionIds do not exist",
      ERROR_CODES.PERMISSION_IDS_INVALID,
    );
  }

  return uniqueIds;
}

// Chuẩn hóa dữ liệu Role từ Mongoose document sang object gọn, đồng nhất cho frontend
function formatRole(role) {
  const permissions = (role.permissionIds || [])
    .filter(Boolean) // Loại bỏ phần tử null/undefined (phòng trường hợp quyền bị xóa khỏi DB)
    .map((permission) =>
      // Nếu đã populate (là object document có _id) thì lấy đủ id, code, name
      // Nếu chưa populate (chỉ là ObjectId thô) thì chỉ lấy id dạng chuỗi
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
    id: role._id.toString(), // Đổi _id của MongoDB thành id dạng chuỗi
    code: role.code,
    name: role.name,
    description: role.description,
    permissionIds: permissions.map((item) => item.id), // Mảng ID tiện cho form/checkbox
    permissions, // Mảng object tiện để hiển thị tên/mã quyền
    createdAt: role.createdAt,
    updatedAt: role.updatedAt,
  };
}

// 1. Lấy danh sách tất cả role (mới nhất xếp lên đầu)
async function listRoles() {
  const roles = await Role.find()
    .populate("permissionIds", "code name") // Lấy kèm code và name từ collection Permission
    .sort({ createdAt: -1 });
  return roles.map(formatRole);
}

// 2. Lấy chi tiết 1 role theo id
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

// 3. Tạo role mới
async function createRole({
  code,
  name,
  description = "",
  permissionIds = [],
}) {
  // Kiểm tra trùng mã code trước khi tạo
  const existing = await Role.findOne({ code });

  if (existing) {
    throw new ConflictError(
      `Role with code ${code} already exists`,
      ERROR_CODES.ROLE_CODE_EXISTS,
      { code }, // Tham số { code } gửi về frontend để vue-i18n chèn vào câu thông báo lỗi
    );
  }

  const validatedPermissionIds = await validatePermissionIds(permissionIds);
  const role = await Role.create({
    code,
    name,
    description,
    permissionIds: validatedPermissionIds,
  });

  // Populate sau khi tạo để trả về object đầy đủ cả mảng permissions
  await role.populate("permissionIds", "code name");

  return formatRole(role);
}

// 4. Cập nhật role theo id
async function updateRole(id, payload) {
  const role = await Role.findById(id);

  if (!role) {
    throw new NotFoundError(
      `Role with id ${id} not found`,
      ERROR_CODES.ROLE_NOT_FOUND,
    );
  }

  // Nếu có gửi code mới và khác với code hiện tại thì mới kiểm tra trùng
  if (payload.code && payload.code !== role.code) {
    //Nếu payload.code được cung cấp và khác với code hiện tại của chính nó, kiểm tra xem code mới đã tồn tại chưa, // $ne = not equal: tìm role KHÁC có cùng mã code này (loại trừ chính nó)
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

  // Dùng !== undefined để chỉ cập nhật những trường client thật sự gửi lên
  // Đồng thời vẫn cho phép gán description thành chuỗi rỗng "" hoặc permissionIds thành []
  if (payload.name !== undefined) {
    role.name = payload.name;
  }

  if (payload.description !== undefined) {
    role.description = payload.description;
  }

  if (payload.permissionIds !== undefined) {
    role.permissionIds = await validatePermissionIds(payload.permissionIds);
  }

  // Lưu thay đổi xuống DB (tự chạy validation của schema và cập nhật updatedAt)
  await role.save();
  await role.populate("permissionIds", "code name");

  return formatRole(role);
}

// 5. Xóa role và gỡ roleId này khỏi mọi user đang giữ nó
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

  // $pull: kéo/xóa giá trị id ra khỏi mảng roleIds của tất cả user có chứa id này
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

const Device = require("../models/device.model.js");
const DeviceStatus = require("../models/device-status.model.js");

const {
  DEVICE_STATUS,
  DEVICE_TIMEOUT_MS,
} = require("../constants/device.constants.js");

const {
  ForbiddenError,
  NotFoundError,
} = require("../../../core/errors/index.js");

const {
  ERROR_CODES,
} = require("../../../constants/messages/error-codes.constants.js");

function isAdminUser(currentUser) {
  return (currentUser?.roles || []).some((role) => role.code === "admin");
}

//Xac dinh xem nguoi dung hien tai co quyen truy cap vao camera hay khong
function assertDeviceAccess(currentUser, deviceId) {
  if (isAdminUser(currentUser)) {
    return; //Admin user has access to all devices
  }

  const allowedDeviceIds = (currentUser?.deviceIds || []).map(String); //Chuyen sang string de so sanh voi deviceId (ObjectId)
  if (!allowedDeviceIds.includes(String(deviceId))) {
    throw new ForbiddenError(
      "You do not have permission to access this device",
      ERROR_CODES.DEVICE_ACCESS_DENIED,
    );
  }
}
//1. Tinh toan trang thai thiet bi
function calculateDeviceStatus(lastSeenAt, mqttReady = true, now = Date.now()) {
  //1. Khong du thong tin de xac dinh trang thai
  if (!mqttReady || !lastSeenAt) {
    return DEVICE_STATUS.UNKNOWN;
  }

  //2. Chuyen Last Seen thanh milliseconds
  const lastSeen = new Date(lastSeenAt).getTime();

  //3. Kiem tra thoi gian hop le
  if (!Number.isFinite(lastSeen) || lastSeen > now) {
    return DEVICE_STATUS.UNKNOWN;
  }

  //4. Tinh thoi gian khong nhan duoc du lieu tu camera
  const elapsed = now - lastSeen;

  //5. Kiem tra Timeout
  if (elapsed > DEVICE_TIMEOUT_MS) {
    return DEVICE_STATUS.OFFLINE;
  }

  //6. Camera van trong thoi gian cho phep, xem nhu online
  return DEVICE_STATUS.ONLINE;
}

//2. Tim camera theo ID
async function findDeviceById(id) {
  // if (!/^[a-fA-F0-9]{24}$/.test(id)) {
  //   throw new BadRequestError("Invalid device ID format");
  // }

  const device = await Device.findById(id).lean(); //.lean() trả về một plain JavaScript object thuần

  if (!device) {
    throw new NotFoundError("Device not found", ERROR_CODES.DEVICE_NOT_FOUND);
  }

  return device;
}

//3. Lay danh sach camera
async function getDevices(mqttReady, currentUser) {
  let filter = {};

  if (!isAdminUser(currentUser)) {
    const allowedDeviceIds = currentUser?.deviceIds || [];
    if (allowedDeviceIds.length === 0) {
      return []; // Người dùng không có quyền truy cập vào bất kỳ thiết bị nào
    }
    filter = { _id: { $in: allowedDeviceIds } };
  }

  const devices = await Device.find(filter).sort({ cameraCode: 1 }).lean(); //sắp xếp tăng dần theo cameraCode

  const now = Date.now();

  return devices.map((device) => ({
    ...device, //(spread operator) sao chép toàn bộ các field sẵn có của camera đó vào một object mới (tránh sửa trực tiếp object gốc).
    status: calculateDeviceStatus(device.lastSeenAt, mqttReady, now),
  }));
}

//4. Lay chi tiet camera
async function getDeviceDetail(id, mqttReady, currentUser) {
  assertDeviceAccess(currentUser, id); //Kiểm tra quyền truy cập của người dùng hiện tại đối với camera

  const device = await findDeviceById(id);

  const latestTelemetry = await DeviceStatus.findOne({ deviceId: device._id })
    .sort({ recordedAt: -1, _id: -1 })
    .lean();

  return {
    ...device,

    status: calculateDeviceStatus(device.lastSeenAt, mqttReady),
    latestTelemetry, //đính kèm bản ghi trạng thái/telemetry mới nhất
  };
}

//5. Lay lich su telemetry cua camera
async function getDeviceTelemetry(id, page, limit, currentUser) {
  assertDeviceAccess(currentUser, id); //Kiểm tra quyền truy cập của người dùng hiện tại đối với camera

  const device = await findDeviceById(id);

  const filter = { deviceId: device._id };

  const skip = (page - 1) * limit; //VD: page = 2, limit = 10 => skip = 10 (bỏ qua 10 bản ghi đầu tiên, lấy từ bản ghi thứ 11 trở đi)

  const [data, total] = await Promise.all([
    DeviceStatus.find(filter) //lấy mảng telemetry của trang hiện tại, sắp xếp mới nhất lên trước
      .sort({ recordedAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    DeviceStatus.countDocuments(filter), //lấy tổng số bản ghi telemetry của camera đó
  ]);

  const totalPages = Math.ceil(total / limit); //ví dụ có 21 bản ghi và limit = 10, 21 / 10 = 2.1 → làm tròn thành 3 trang

  return {
    data,

    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  };
}
module.exports = {
  calculateDeviceStatus,
  getDevices,
  getDeviceDetail,
  getDeviceTelemetry,
};

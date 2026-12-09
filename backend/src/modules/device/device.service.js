const { DEVICE_STATUS, DEVICE_TIMEOUT_MS } = require("./device.constants.js");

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

module.exports = { calculateDeviceStatus };

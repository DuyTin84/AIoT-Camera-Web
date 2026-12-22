const deviceService = require("../services/device.service.js");

const {
  success,
  paginated,
} = require("../../../core/response/api-response.helper.js");

const {
  getMqttStatus,
} = require("../../../infrastructure/mqtt/mqtt.service.js");

function isMqttReady() {
  const mqttStatus = getMqttStatus();

  return mqttStatus.connected && mqttStatus.subscribed;
}

//1. Lay danh sach camera
async function getDevices(req, res, next) {
  try {
    const data = await deviceService.getDevices(isMqttReady(), req.user);

    return success(res, data);
  } catch (error) {
    next(error);
  }
}

//2. Lay chi tiet camera
async function getDeviceDetail(req, res, next) {
  try {
    const { id } = req.validated.params;
    const data = await deviceService.getDeviceDetail(
      id,
      isMqttReady(),
      req.user,
    );

    return success(res, data);
  } catch (error) {
    next(error);
  }
}

//3. Lay lich su telemetry cua camera
async function getDeviceTelemetry(req, res, next) {
  try {
    const { id } = req.validated.params;
    const { page, limit } = req.validated.query;

    const result = await deviceService.getDeviceTelemetry(
      id,
      page,
      limit,
      req.user,
    );

    return paginated(res, result.data, result.pagination);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getDevices,
  getDeviceDetail,
  getDeviceTelemetry,
};

const {
  validateDeviceStatus,
} = require("../validations/device-status.validation.js");

const {
  saveDeviceStatus,
} = require("../../../modules/device/services/device-status.service.js");

async function handleDeviceStatus(cameraCode, content, receivedAt, isRetained) {
  for (const camera of content) {
    //1. Kiem tra du lieu
    const result = validateDeviceStatus(cameraCode, camera);

    // Neu khong hop le thi bo qua
    if (!result.valid) {
      console.error("[DEVICE] Validation failed:", {
        cameraCode,
        errors: result.errors,
      });
      continue;
    }

    //2. Luu du lieu vao database
    try {
      const telemetry = await saveDeviceStatus(camera, receivedAt, isRetained);
      console.log("[DEVICE] Telemetry saved:", {
        cameraCode: camera.serial_number,
        telemetryId: telemetry._id.toString(),
        status: camera.status,
        temperature: camera.temperature,
        cpuUsage: camera.cpu_usage,
        memoryUsage: camera.memory_usage,
      });
    } catch (error) {
      console.error("[DEVICE] Save failed:", {
        cameraCode,
        errorName: error.name,
        errorCode: error.code,
        errorMessage: error.message,
      });
    }

    //3. Neu hop le thi tiep tuc xu ly
    // console.log("-------------------------");
    // console.log("[DEVICE] Validation successful");
    // console.log("Camera:", camera.serial_number);
    // console.log("Status:", camera.status);
    // console.log("Temperature:", camera.temperature);
    // console.log("CPU:", camera.cpu_usage);
    // console.log("Memory:", camera.memory_usage);
    // console.log("Timestamp:", camera.timestamp);
    // console.log("Received at:", new Date().toISOString());
  }
}

module.exports = handleDeviceStatus;

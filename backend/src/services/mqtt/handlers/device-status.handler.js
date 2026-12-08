const {
  validateDeviceStatus,
} = require("../../../validations/mqtt.validation.js");

function handleDeviceStatus(cameraCode, content) {
  for (camera of content) {
    //1. Kiem tra du lieu
    const result = validateDeviceStatus(cameraCode, camera);

    //2. Neu khong hop le thi bo qua
    if (!result.valid) {
      console.error("[DEVICE] Validation failed:", { errors: result.errors });
      continue;
    }

    //3. Neu hop le thi tiep tuc xu ly
    console.log("-------------------------");
    console.log("[DEVICE] Validation successful");
    console.log("Camera:", camera.serial_number);
    console.log("Status:", camera.status);
    console.log("Temperature:", camera.temperature);
    console.log("CPU:", camera.cpu_usage);
    console.log("Memory:", camera.memory_usage);
    console.log("Timestamp:", camera.timestamp);
    console.log("Received at:", new Date().toISOString());
  }
}

module.exports = handleDeviceStatus;

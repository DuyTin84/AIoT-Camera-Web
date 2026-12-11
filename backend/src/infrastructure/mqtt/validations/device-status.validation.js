function validateDeviceStatus(cameraCode, camera) {
  const errors = [];

  // 1. Kiểm tra dữ liệu đầu vào
  if (!camera || typeof camera !== "object" || Array.isArray(camera)) {
    return {
      valid: false,
      errors: ["Invalid camera data"],
    };
  }

  // 2. Kiểm tra serial_number
  if (
    typeof camera.serial_number !== "string" ||
    camera.serial_number.trim() === ""
  ) {
    errors.push("Invalid serial_number");
  } else if (camera.serial_number !== cameraCode) {
    errors.push("Camera code mismatch");
  }

  // 3. Kiểm tra timestamp
  if (
    typeof camera.timestamp !== "string" ||
    Number.isNaN(Date.parse(camera.timestamp))
  ) {
    errors.push("Invalid timestamp");
  }

  // 4. Kiểm tra timezone
  if (typeof camera.timezone !== "string" || camera.timezone.trim() === "") {
    errors.push("Invalid timezone");
  }

  // 5. Kiểm tra status
  if (!["online", "offline"].includes(camera.status)) {
    //Kiểm tra giá trị được phép bằng includes()
    errors.push("Invalid status");
  }

  // 6. Kiểm tra temperature
  if (!Number.isFinite(camera.temperature)) {
    //Kiểm tra kiểu số bằng Number.isFinite()
    errors.push("Invalid temperature");
  }

  // 7. Kiểm tra CPU
  if (
    !Number.isFinite(camera.cpu_usage) ||
    camera.cpu_usage < 0 ||
    camera.cpu_usage > 100
  ) {
    errors.push("Invalid cpu_usage");
  }

  // 8. Kiểm tra RAM
  if (
    !Number.isFinite(camera.memory_usage) ||
    camera.memory_usage < 0 ||
    camera.memory_usage > 100
  ) {
    errors.push("Invalid memory_usage");
  }

  // 9. Trả về kết quả
  return {
    valid: errors.length === 0,
    errors: errors,
  };
}

module.exports = { validateDeviceStatus };

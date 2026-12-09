const { MQTT_TYPES } = require("../../constants/mqtt.constants.js");

const handleDeviceStatus = require("./handlers/device-status.handler.js");

async function handleMessage(topic, message, packet) {
  //Ghi nhan ngay thoi diem nhan message
  const receivedAt = new Date();

  try {
    // 1. Chuyển đổi JSON
    const data = JSON.parse(message.toString());

    // 2. Lấy mã camera từ Topic
    const parts = topic.split("/");
    const cameraCode = parts[parts.length - 1];

    // 3. Kiểm tra cấu trúc cơ bản
    if (!data || !Array.isArray(data.content) || data.content.length === 0) {
      console.error("[MQTT] Invalid content");
      return;
    }

    //4. Kiem tra trang thai message
    if (data.status !== "success") {
      console.warn("[MQTT] Unsuccessful message");
      return;
    }

    // 5. Phân loại và xử lý message
    switch (data.type) {
      case MQTT_TYPES.DEVICE_STATUS:
        handleDeviceStatus(
          cameraCode,
          data.content,
          receivedAt,
          packet?.retain === true,
        );
        break;

      default:
        console.warn("[MQTT] Unsupported type:", data.type);
    }
  } catch (error) {
    console.error("[MQTT] Message error:", error.message);
  }
}

module.exports = handleMessage;

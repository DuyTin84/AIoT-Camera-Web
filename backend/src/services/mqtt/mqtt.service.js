const mqtt = require("mqtt");
const env = require("../../config/env.config.js");
const handleMessage = require("./mqtt-message.handler.js");

function connectMqtt() {
  const url = `${env.mqtt.protocol}://${env.mqtt.host}:${env.mqtt.port}`;

  //console.log("[MQTT] Connecting to:", url);

  const client = mqtt.connect(url, {
    username: env.mqtt.username || undefined,
    password: env.mqtt.password || undefined,

    clean: true, //Bắt đầu phiên mới hoàn toàn, xóa lịch sử và các topic đã đăng ký từ lần kết nối trước.
    keepalive: 60, //Gửi tín hiệu "còn sống" lên server mỗi 60 giây nếu không có dữ liệu qua lại để giữ kết nối.
    reconnectPeriod: 5000, //Tự động thử kết nối lại sau mỗi 5 giây (5000ms) nếu bị rớt mạng.
    connectTimeout: 10000, //Hủy kết nối và báo lỗi nếu quá 10 giây (10000ms) mà chưa nối được tới server.
    resubscribe: false, //Tắt tự động subscribe lại vì code đã chủ động subscribe trong sự kiện connect
  });

  //1. Ket noi thanh cong
  client.on("connect", () => {
    console.log("[MQTT] Connected:", url);

    client.subscribe(
      env.mqtt.topic,
      { qos: env.mqtt.qos },
      (error, granted) => {
        if (error || !granted?.length || granted.some((item) => item.qos > 2)) {
          console.error(
            "[MQTT] Subscribe failed",
            error?.message || "Subscription rejected",
          );
          return;
        }

        console.log("[MQTT] Subscribed:", granted);
      },
    );
  });

  //2. Nhan message
  client.on("message", handleMessage);
  //<=>
  // client.on("message", (topic, message) => {
  //   handleMessage(topic, message);
  // });

  //3. Dang ket noi lai
  client.on("reconnect", () => {
    console.log("[MQTT] Reconnecting...");
  });

  //4. Mat ket noi
  client.on("close", () => {
    console.log("[MQTT] Connection closed");
  });

  //5. Xay ra loi
  client.on("error", (error) => {
    console.error("[MQTT] Error:", {
      message: error.message,
      code: error.code,
      hostname: error.hostname,
      port: error.port,
    });
  });

  return client;
}

module.exports = { connectMqtt };

const mqtt = require("mqtt");
const env = require("../../config/env.config.js");
const handleMessage = require("./mqtt-message.handler.js");

//Trang thai ket noi MQTT
let isConnected = false; //Đã kết nối với Broker hay chưa
let isSubscribed = false; //Đã đăng ký Topic thành công hay chưa
let reconnectAttempts = 0; //Số lần thử kết nối lại trong đợt gián đoạn hiện tại
let hasConnected = false; //Đã từng kết nối thành công kể từ khi Backend khởi động hay chưa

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
    isConnected = true;
    isSubscribed = false;

    if (hasConnected) {
      console.log("[MQTT] Reconnected Successfully");
    } else {
      console.log("[MQTT] Connected:", url);
    }

    hasConnected = true;
    reconnectAttempts = 0;

    //Dang ky topic sau moi lan ket noi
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

        isSubscribed = client.connected; //client.connected tra ve true neu dang ket noi voi broker, false neu dang ngat ket noi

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
    reconnectAttempts++;

    console.warn(`[MQTT] Reconnecting... (Attempt ${reconnectAttempts})`);
  });

  //4. Mat ket noi
  client.on("close", () => {
    isConnected = false;
    isSubscribed = false;

    console.log("[MQTT] Connection closed");
  });

  //5. MQTT Client chuyen sang trang thai offline
  client.on("offline", () => {
    isConnected = false;
    isSubscribed = false;

    console.warn("[MQTT] Client is offline");
  });

  //6. Xay ra loi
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

//Lay trang thai hien tai cua MQTT
function getMqttStatus() {
  return {
    connected: isConnected,
    subscribed: isSubscribed,
    reconnectAttempts,
  };
}

module.exports = { connectMqtt, getMqttStatus };

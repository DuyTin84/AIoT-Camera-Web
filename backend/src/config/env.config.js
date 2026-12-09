require("dotenv").config();

const env = {
  port: Number(process.env.PORT || 4000),

  database: {
    uri: process.env.MONGODB_URI,
    name: process.env.MONGODB_NAME,
  },

  mqtt: {
    protocol: process.env.MQTT_PROTOCOL,
    host: process.env.MQTT_HOST,
    port: Number(process.env.MQTT_PORT),

    topic: process.env.MQTT_TOPIC,
    qos: Number(process.env.MQTT_QOS || 1),

    username: process.env.MQTT_USERNAME,
    password: process.env.MQTT_PASSWORD,
  },
};

// console.log("[CONFIG] MQTT:", {
//   protocol: env.mqtt.protocol,
//   host: env.mqtt.host,
//   port: env.mqtt.port,
//   topic: env.mqtt.topic,
//   qos: env.mqtt.qos,
// });

module.exports = env;

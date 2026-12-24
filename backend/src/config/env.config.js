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

  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || "15m",
    refreshSecret: process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
    refreshExpiresDays: Number(process.env.JWT_REFRESH_EXPIRES_DAYS || 7),
  },

  cookie: {
    secure: process.env.COOKIE_SECURE === "true",
    sameSite: process.env.COOKIE_SAME_SITE || "lax",
  },

  seedAdmin: {
    username: process.env.SEED_ADMIN_USERNAME || "admin",
    password: process.env.SEED_ADMIN_PASSWORD,
    fullName: process.env.SEED_ADMIN_FULL_NAME || "Admin",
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

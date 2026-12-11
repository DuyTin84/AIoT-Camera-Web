const env = require("./config/env.config.js");
const app = require("./app.js");
// const Device = require("./modules/device/device.model.js");
// const DeviceStatus = require("./modules/device/device-status.model.js");

const connectDB = require("./config/db.config.js");

const { connectMqtt } = require("./infrastructure/mqtt/mqtt.service.js");

async function startServer() {
  try {
    //1. Connect to MongoDB
    await connectDB();
    //2. Khoi tao Model va index
    // await Promise.all([Device.init(), DeviceStatus.init()]);

    console.log("[DATABASE] Models initialized");
    //3. Start the server
    app.listen(env.port, () => {
      console.log(`[SERVER] Running at http://localhost:${env.port}`);
    });
    //4. Connect to MQTT broker
    connectMqtt();
  } catch (error) {
    console.error("[SERVER] Startup failed:", error.message);
    process.exit(1);
  }
}

startServer();

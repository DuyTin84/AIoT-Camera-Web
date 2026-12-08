const env = require("./config/env.config.js");
const app = require("./app.js");

const { connectMqtt } = require("./services/mqtt/mqtt.service.js");

app.listen(env.port, () => {
  console.log(`[SERVER] Running at http://localhost:${env.port}`);
});

connectMqtt();

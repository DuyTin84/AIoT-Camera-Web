const mongoose = require("mongoose");
const env = require("./env.config");

async function connectDB() {
  if (!env.database.uri) {
    throw new Error("Missing MONGODB_URI");
  }

  console.log("[DATABASE] Connecting to MongoDB Atlas...");
  await mongoose.connect(env.database.uri, {
    dbName: env.database.name,
    serverSelectionTimeoutMS: 10000, // 10 seconds timeout
  });

  console.log("[DATABASE] Connected successfully");
  console.log("[DATABASE] Database Name:", env.database.name);
}

mongoose.connection.on("disconnected", () => {
  console.warn("[DATABASE] Connection lost");
});

mongoose.connection.on("reconnected", () => {
  console.log("[DATABASE] Reconnected successfully");
});

mongoose.connection.on("error", (error) => {
  console.error("[DATABASE] Error:", error.name);
});

module.exports = connectDB;

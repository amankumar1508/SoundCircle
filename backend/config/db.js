const mongoose = require("mongoose");

let lastDbError = null;

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    lastDbError = "MONGO_URI not set";
    console.warn("MONGO_URI not set; skipping MongoDB connection");
    return;
  }
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      family: 4,
      serverSelectionTimeoutMS: 10000,
    });
    lastDbError = null;
    console.log("MongoDB Connected");
  } catch (err) {
    lastDbError = err.message;
    console.warn("MongoDB connection failed (OTP & Socket.IO still active):", err.message);
  }
};

connectDB.getStatus = () => ({
  readyState: mongoose.connection.readyState,
  error: lastDbError,
});

module.exports = connectDB;

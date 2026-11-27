const mongoose = require("mongoose");

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    console.warn("MONGO_URI not set; skipping MongoDB connection");
    return;
  }
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected");
  } catch (err) {
    console.warn("MongoDB connection failed (OTP & Socket.IO still active):", err.message);
  }
};

module.exports = connectDB;

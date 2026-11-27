const mongoose = require("mongoose");

const roomSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    roomCode: {
      type: String,
      required: true,
      unique: true,
    },

    currentSong: {
      type: Object,
      default: null,
    },

    isPlaying: {
      type: Boolean,
      default: false,
    },

    currentTime: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Room", roomSchema);
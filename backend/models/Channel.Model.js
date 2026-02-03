const mongoose = require("mongoose");

const channelSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", unique: true },
  channelName: String,
  description: String,
  avatar: String
}, { timestamps: true });

module.exports = mongoose.model("Channel", channelSchema);

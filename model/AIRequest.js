const mongoose = require("mongoose");

const aiRequestSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    note: { type: mongoose.Schema.Types.ObjectId, ref: "Note", required: true },
    requestType: { type: String, enum: ["summary", "questions"], required: true },
    aiResponse: { type: String, required: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model("AIRequest", aiRequestSchema);

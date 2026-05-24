const mongoose = require("mongoose");

const postSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String },
  author: { type: String, default: "unknown" },
  subreddit: { type: String, default: "r/general" },
  status: { type: String, enum: ["spam", "toxic", "safe", "pending"], default: "pending" },
  flair: { type: String },
  toxicity: { type: Number, default: 0, min: 0, max: 100 },
  spamScore: { type: Number, default: 0, min: 0, max: 100 },
  recommendation: { type: String },
  moderatorAction: { type: String, enum: ["approved", "removed", "warned", null], default: null },
  moderatorNote: { type: String },
  reports: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date }
});

module.exports = mongoose.model("Post", postSchema);

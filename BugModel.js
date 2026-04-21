const mongoose = require("mongoose");
// Bug schema to track issues related to tasks

const bugSchema = new mongoose.Schema({
  taskId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Task",
    required: true
  },
  description: String,
  reportedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  status: {
    type: String,
    enum: ["open", "fixed", "reopened", "closed"],
    default: "open"
  },
  reassignCount: {
    type: Number,
    default: 0
  },
  comments: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("Bug", bugSchema);
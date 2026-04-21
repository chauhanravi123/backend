const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema({
  taskId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Task"
  },
  task_name: String,
  description: String,
  assigned_to: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  status: {
    type: String,
    enum: ["Pending", "In Progress", "Completed"],
    default: "Pending"
  }
});

const moduleSchema = new mongoose.Schema({
  module_name: String,
  tasks: [taskSchema]
});

const projectSchema = new mongoose.Schema({
  project_name: String,
  description: String,
  created_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  modules: [moduleSchema],
  created_at: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("Project", projectSchema);
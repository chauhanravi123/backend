const express = require("express");
const router = express.Router();
const Project = require("../models/ProjectModel");
const Task = require("../models/TaskModel");

// Create Project
router.post("/create", async (req, res) => {
  const { project_name, description, user_id } = req.body;

  const project = new Project({
    project_name,
    description,
    created_by: user_id
  });

  await project.save();
  res.json(project);
});

// Add Module
router.post("/add-module", async (req, res) => {
  const { project_id, module_name } = req.body;

  const project = await Project.findById(project_id);
  project.modules.push({ module_name });

  await project.save();
  res.json(project);
});

// Add Task to Project and create central task entry
router.post("/add-task", async (req, res) => {
  const { project_id, module_id, task_name, description, assigned_to, createdBy } = req.body;

  const task = new Task({
    projectId: project_id,
    moduleId: module_id,
    title: task_name,
    description,
    assignedTo: assigned_to,
    createdBy,
    status: "pending"
  });

  await task.save();

  const project = await Project.findById(project_id);
  const module = project.modules.id(module_id);
  module.tasks.push({
    taskId: task._id,
    task_name,
    description,
    assigned_to,
    status: "Pending"
  });

  await project.save();
  res.json({ project, task });
});

// Get all projects with nested modules and tasks
router.get("/", async (req, res) => {
  const projects = await Project.find()
    .populate("modules.tasks.assigned_to", "name role");

  res.json(projects);
});

module.exports = router;
const express = require("express");
const router = express.Router();
const Task = require("../models/TaskModel");
const Project = require("../models/ProjectModel");
const auth = require("../middleware/auth");

const projectStatusMap = {
  pending: "Pending",
  in_progress: "In Progress",
  testing: "In Progress",
  completed: "Completed"
};

async function syncProjectTask(task) {
  if (!task.projectId || !task.moduleId) return;
  const project = await Project.findById(task.projectId);
  if (!project) return;

  const module = project.modules.id(task.moduleId);
  if (!module) return;

  const projectTask = module.tasks.find((t) => t.taskId?.toString() === task._id.toString());
  if (!projectTask) return;

  projectTask.status = projectStatusMap[task.status] || projectTask.status;
  await project.save();
}

router.get("/", auth(), async (req, res) => {
  const tasks = await Task.find()
    .populate("assignedTo", "name role")
    .populate("createdBy", "name role");
  res.json(tasks);
});

router.get("/my", auth(), async (req, res) => {
  const tasks = await Task.find({ assignedTo: req.user._id })
    .populate("assignedTo", "name role")
    .populate("createdBy", "name role");
  res.json(tasks);
});

router.post("/create", auth(["manager"]), async (req, res) => {
  const { projectId, moduleId, title, description, assignedTo } = req.body;
  const task = new Task({
    projectId,
    moduleId,
    title,
    description,
    assignedTo,
    createdBy: req.user._id,
    status: "pending"
  });

  await task.save();
  await syncProjectTask(task);
  res.json(task);
});

router.put("/:id", auth(["manager", "tester", "developer"]), async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: "Task not found" });

  const updates = req.body;
  Object.assign(task, updates);
  await task.save();
  await syncProjectTask(task);

  res.json(task);
});

router.post("/:id/submit", auth(["developer"]), async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: "Task not found" });

  task.status = "testing";
  if (req.body.totalTime) task.totalTime += Number(req.body.totalTime);
  await task.save();
  await syncProjectTask(task);

  res.json(task);
});

router.post("/:id/approve", auth(["tester", "manager"]), async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: "Task not found" });

  task.status = "completed";
  await task.save();
  await syncProjectTask(task);

  res.json(task);
});

router.post("/:id/time", auth(["developer"]), async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: "Task not found" });

  task.totalTime += Number(req.body.hours || 0);
  await task.save();
  res.json(task);
});

module.exports = router;
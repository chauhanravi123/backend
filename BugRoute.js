const express = require("express");
const router = express.Router();
const Bug = require("../models/BugModel");
const Task = require("../models/TaskModel");
const auth = require("../middleware/auth");

router.post("/", auth(["tester"]), async (req, res) => {
  const { taskId, description, assignedTo, comments } = req.body;
  const bug = new Bug({
    taskId,
    description,
    reportedBy: req.user._id,
    assignedTo,
    comments,
    status: "open"
  });

  await bug.save();
  await Task.findByIdAndUpdate(taskId, { $inc: { bugCount: 1 } });

  res.json(bug);
});

router.get("/", auth(), async (req, res) => {
  const bugs = await Bug.find()
    .populate("taskId", "title status")
    .populate("reportedBy", "name role")
    .populate("assignedTo", "name role");
  res.json(bugs);
});

router.put("/:id/status", auth(["tester", "developer", "manager", "admin"]), async (req, res) => {
  const bug = await Bug.findById(req.params.id);
  if (!bug) return res.status(404).json({ message: "Bug not found" });

  bug.status = req.body.status || bug.status;
  if (req.body.comments) bug.comments = req.body.comments;
  await bug.save();

  res.json(bug);
});

router.put("/:id/reassign", auth(["tester"]), async (req, res) => {
  const bug = await Bug.findById(req.params.id);
  if (!bug) return res.status(404).json({ message: "Bug not found" });

  bug.assignedTo = req.body.assignedTo;
  bug.reassignCount += 1;
  if (req.body.comments) bug.comments = req.body.comments;
  await bug.save();

  await Task.findByIdAndUpdate(bug.taskId, { $inc: { ticketReassignCount: 1 } });

  res.json(bug);
});

module.exports = router;
const express = require("express");
const router = express.Router();
const User = require("../models/UserModel");

router.get("/developers", async (req, res) => {
  const devs = await User.find({ role: "developer" });
  res.json(devs);
});

module.exports = router;
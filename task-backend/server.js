require("dotenv").config();
const express = require("express");
const cors = require("cors");
const Task = require("./models/Task");
const mongoose = require("mongoose");

const app = express();
app.use(cors());
app.use(express.json());

const port = process.env.PORT || 5000;

//Connect to mongo db
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected!"))
  .catch((err) => console.error("MongoDB connection error: ", err));

//==== ROUTES=====

//GET all tasks
app.get("/tasks", async (req, res) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ err: err.message });
  }
});

//POST a new task
app.post("/tasks", async (req, res) => {
  try {
    const { title } = req.body;
    if (!title) return res.status(400).json({ error: "Title is required!" });
    const newTask = new Task({ title, completed: false });
    const savedTask = await newTask.save();
    res.status(201).json(savedTask);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

//PUT toggle completed
app.put("/tasks/:id", async (req, res) => {
  try {
    const { completed } = req.body;
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ error: "Task not found" });
    task.completed = completed !== undefined ? completed : task.completed;
    await task.save();
    res.json(task);
  } catch (err) {
    res.status(400).json({ error: error.message });
  }
});

//DELETE task
app.delete("/tasks/:id", async (req, res) => {
  try {
    const deleted = await Task.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Task not found!" });
    res.json({ message: "Task Deleted!" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(port, () => console.log(`Server running on port ${port}`));

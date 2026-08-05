const express = require("express");
const prisma = require("../lib/prisma");
const requireAuth = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth); // every route below requires a valid token

// GET /api/tasks?status=pending|completed&priority=LOW|MEDIUM|HIGH&category=Work
router.get("/", async (req, res) => {
  try {
    const { status, priority, category } = req.query;
    const where = { userId: req.userId };

    if (status === "pending") where.completed = false;
    if (status === "completed") where.completed = true;
    if (priority) where.priority = priority.toUpperCase();
    if (category) where.category = category;

    const tasks = await prisma.task.findMany({
      where,
      orderBy: [{ completed: "asc" }, { dueDate: "asc" }, { createdAt: "desc" }],
    });
    res.json(tasks);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not fetch tasks" });
  }
});

// POST /api/tasks
router.post("/", async (req, res) => {
  try {
    const { title, description, priority, category, dueDate } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ error: "Title is required" });
    }

    const task = await prisma.task.create({
      data: {
        title: title.trim(),
        description: description || null,
        priority: priority ? priority.toUpperCase() : "MEDIUM",
        category: category || null,
        dueDate: dueDate ? new Date(dueDate) : null,
        userId: req.userId,
      },
    });
    res.status(201).json(task);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not create task" });
  }
});

// Helper: fetch a task and make sure it belongs to the logged-in user
async function findOwnedTask(id, userId) {
  const task = await prisma.task.findUnique({ where: { id } });
  if (!task || task.userId !== userId) return null;
  return task;
}

// PUT /api/tasks/:id  (edit any field, including toggling `completed`)
router.put("/:id", async (req, res) => {
  try {
    const existing = await findOwnedTask(req.params.id, req.userId);
    if (!existing) return res.status(404).json({ error: "Task not found" });

    const { title, description, completed, priority, category, dueDate } = req.body;

    const task = await prisma.task.update({
      where: { id: req.params.id },
      data: {
        ...(title !== undefined && { title: title.trim() }),
        ...(description !== undefined && { description }),
        ...(completed !== undefined && { completed }),
        ...(priority !== undefined && { priority: priority.toUpperCase() }),
        ...(category !== undefined && { category }),
        ...(dueDate !== undefined && { dueDate: dueDate ? new Date(dueDate) : null }),
      },
    });
    res.json(task);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not update task" });
  }
});

// PATCH /api/tasks/:id/toggle  (quick complete/uncomplete)
router.patch("/:id/toggle", async (req, res) => {
  try {
    const existing = await findOwnedTask(req.params.id, req.userId);
    if (!existing) return res.status(404).json({ error: "Task not found" });

    const task = await prisma.task.update({
      where: { id: req.params.id },
      data: { completed: !existing.completed },
    });
    res.json(task);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not toggle task" });
  }
});

// DELETE /api/tasks/:id
router.delete("/:id", async (req, res) => {
  try {
    const existing = await findOwnedTask(req.params.id, req.userId);
    if (!existing) return res.status(404).json({ error: "Task not found" });

    await prisma.task.delete({ where: { id: req.params.id } });
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not delete task" });
  }
});

module.exports = router;

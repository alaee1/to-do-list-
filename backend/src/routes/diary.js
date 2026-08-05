const express = require("express");
const fs = require("fs");
const path = require("path");
const prisma = require("../lib/prisma");
const requireAuth = require("../middleware/auth");
const upload = require("../middleware/upload");

const router = express.Router();
router.use(requireAuth);

// GET /api/diary  -> all entries for this user, newest first
router.get("/", async (req, res) => {
  try {
    const entries = await prisma.diaryEntry.findMany({
      where: { userId: req.userId },
      orderBy: { date: "desc" },
    });
    res.json(entries);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not fetch diary entries" });
  }
});

// POST /api/diary  (multipart/form-data: content, date, optional "image" file)
router.post("/", upload.single("image"), async (req, res) => {
  try {
    const { content, date } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ error: "Entry content is required" });
    }

    const entry = await prisma.diaryEntry.create({
      data: {
        content: content.trim(),
        date: date ? new Date(date) : new Date(),
        imageUrl: req.file ? `/uploads/${req.file.filename}` : null,
        userId: req.userId,
      },
    });
    res.status(201).json(entry);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not create diary entry" });
  }
});

async function findOwnedEntry(id, userId) {
  const entry = await prisma.diaryEntry.findUnique({ where: { id } });
  if (!entry || entry.userId !== userId) return null;
  return entry;
}

// PUT /api/diary/:id  (multipart/form-data, optional new "image" file replaces the old one)
router.put("/:id", upload.single("image"), async (req, res) => {
  try {
    const existing = await findOwnedEntry(req.params.id, req.userId);
    if (!existing) return res.status(404).json({ error: "Entry not found" });

    const { content, date } = req.body;
    let imageUrl = existing.imageUrl;

    if (req.file) {
      // remove the old image file from disk, if any, before pointing at the new one
      if (existing.imageUrl) {
        const oldPath = path.join(__dirname, "../..", existing.imageUrl);
        fs.unlink(oldPath, () => {}); // best-effort; ignore if already gone
      }
      imageUrl = `/uploads/${req.file.filename}`;
    }

    const entry = await prisma.diaryEntry.update({
      where: { id: req.params.id },
      data: {
        ...(content !== undefined && { content: content.trim() }),
        ...(date !== undefined && { date: new Date(date) }),
        imageUrl,
      },
    });
    res.json(entry);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not update diary entry" });
  }
});

// DELETE /api/diary/:id
router.delete("/:id", async (req, res) => {
  try {
    const existing = await findOwnedEntry(req.params.id, req.userId);
    if (!existing) return res.status(404).json({ error: "Entry not found" });

    if (existing.imageUrl) {
      const imgPath = path.join(__dirname, "../..", existing.imageUrl);
      fs.unlink(imgPath, () => {});
    }

    await prisma.diaryEntry.delete({ where: { id: req.params.id } });
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not delete diary entry" });
  }
});

module.exports = router;

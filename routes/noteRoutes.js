const express = require("express");
const router = express.Router();
const {
  createNote,
  getMyNotes,
  updateNote,
  deleteNote,
  generateStudyHelp,
  getRequestHistory,
  getUsageReport
} = require("../controller/noteController");
const { verifyToken, checkAdmin } = require("../middleware/authMiddleware");
const aiRateLimit = require("../middleware/rateLimiter");

router.post("/", verifyToken, createNote);
router.get("/", verifyToken, getMyNotes);
router.put("/:id", verifyToken, updateNote);
router.delete("/:id", verifyToken, deleteNote);

router.post("/ai", verifyToken, aiRateLimit, generateStudyHelp);
router.get("/ai/history", verifyToken, getRequestHistory);
router.get("/admin/stats", verifyToken, checkAdmin, getUsageReport);

module.exports = router;

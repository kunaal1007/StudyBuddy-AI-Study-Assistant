const express = require('express');
const {
  createNote, getNotes, updateNote, deleteNote,
  generateAI, getAIHistory, getAdminStats
} = require('../controllers/noteController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const customRateLimiter = require('../middleware/rateLimiter');

const router = express.Router();

router.route('/')
  .post(protect, createNote)
  .get(protect, getNotes);

router.route('/:id')
  .put(protect, updateNote)
  .delete(protect, deleteNote);

router.post('/ai/generate', protect, customRateLimiter, generateAI);
router.get('/ai/history', protect, getAIHistory);
router.get('/admin/stats', protect, adminOnly, getAdminStats);

module.exports = router;

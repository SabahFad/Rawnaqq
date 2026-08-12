const express = require('express');
const router = express.Router();
const {
  createMessage,
  getMessages,
  getMessageById,
  markAsRead,
  deleteMessage,
} = require('../controllers/contactController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// Public
router.post('/', createMessage);

// Admin only
router.get('/', protect, adminOnly, getMessages);
router.get('/:id', protect, adminOnly, getMessageById);
router.patch('/:id/read', protect, adminOnly, markAsRead);
router.delete('/:id', protect, adminOnly, deleteMessage);

module.exports = router;
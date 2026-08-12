const express = require('express');
const router = express.Router();
const {
  getCategories,
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/categoryController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Public
router.get('/',     getCategories);
router.get('/:id',  getCategoryById);

// Admin only
router.get('/admin/all',  protect, adminOnly, getAllCategories);
router.post('/',          protect, adminOnly, upload.single('image'), createCategory);
router.put('/:id',        protect, adminOnly, upload.single('image'), updateCategory);
router.delete('/:id',     protect, adminOnly, deleteCategory);

module.exports = router;
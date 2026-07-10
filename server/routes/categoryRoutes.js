const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/authMiddleware');
const {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
} = require('../controllers/categoryController');

// Public
router.get('/', getAllCategories);
router.get('/:id', getCategoryById);

// Admin only
router.post('/', protect, restrictTo('admin', 'super_admin'), createCategory);
router.put('/:id', protect, restrictTo('admin', 'super_admin'), updateCategory);
router.delete('/:id', protect, restrictTo('admin', 'super_admin'), deleteCategory);

module.exports = router;

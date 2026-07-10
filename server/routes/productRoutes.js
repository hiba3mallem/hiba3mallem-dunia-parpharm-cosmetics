const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/authMiddleware');
const {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');

// Public
router.get('/', getAllProducts);
router.get('/:id', getProductById);

// Admin only
router.post('/', protect, restrictTo('admin', 'super_admin'), createProduct);
router.put('/:id', protect, restrictTo('admin', 'super_admin'), updateProduct);
router.delete('/:id', protect, restrictTo('admin', 'super_admin'), deleteProduct);

module.exports = router;
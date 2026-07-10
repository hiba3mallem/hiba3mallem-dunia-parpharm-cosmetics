const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/authMiddleware');
const {
  getAllPromoPacks,
  getPromoPackById,
  createPromoPack,
  updatePromoPack,
  deletePromoPack,
} = require('../controllers/promoPackController');

// Public
router.get('/', getAllPromoPacks);
router.get('/:id', getPromoPackById);

// Admin only
router.post('/', protect, restrictTo('admin', 'super_admin'), createPromoPack);
router.put('/:id', protect, restrictTo('admin', 'super_admin'), updatePromoPack);
router.delete('/:id', protect, restrictTo('admin', 'super_admin'), deletePromoPack);

module.exports = router;

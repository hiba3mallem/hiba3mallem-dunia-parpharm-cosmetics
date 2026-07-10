const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/authMiddleware');
const {
  getMyLoyalty,
  getUserLoyalty,
  adjustLoyaltyPoints,
  getLoyaltySettings,
} = require('../controllers/loyaltyController');

// Customer
router.get('/me', protect, getMyLoyalty);

// Admin
router.get('/settings', protect, restrictTo('admin', 'super_admin'), getLoyaltySettings);
router.get('/user/:userId', protect, restrictTo('admin', 'super_admin'), getUserLoyalty);
router.post('/adjust', protect, restrictTo('admin', 'super_admin'), adjustLoyaltyPoints);

module.exports = router;

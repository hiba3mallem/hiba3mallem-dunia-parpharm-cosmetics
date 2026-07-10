const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/authMiddleware');
const {
  createDelivery,
  getAllDeliveries,
  getDeliveryByOrder,
  updateDeliveryStatus,
} = require('../controllers/deliveryController');

// Customer: view their delivery
router.get('/order/:orderId', protect, getDeliveryByOrder);

// Admin only
router.get('/', protect, restrictTo('admin', 'super_admin'), getAllDeliveries);
router.post('/', protect, restrictTo('admin', 'super_admin'), createDelivery);
router.put('/:id/status', protect, restrictTo('admin', 'super_admin'), updateDeliveryStatus);

module.exports = router;

const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/authMiddleware');
const {
  getInvoicesByOrder,
  getInvoiceById,
  generateDocument,
  getAllInvoices,
} = require('../controllers/invoiceController');

// Customers can view invoices for their own orders (controller handles auth check)
router.get('/order/:orderId', protect, getInvoicesByOrder);
router.get('/:id', protect, getInvoiceById);

// Admin only
router.get('/', protect, restrictTo('admin', 'super_admin'), getAllInvoices);
router.post('/generate', protect, restrictTo('admin', 'super_admin'), generateDocument);

module.exports = router;

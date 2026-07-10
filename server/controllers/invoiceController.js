const Invoice = require('../models/Invoice');
const { INVOICE_TYPE } = require('../constants/enums');
const invoiceService = require('../services/invoice.service');

// @desc   Get all invoices for a specific order
// @route  GET /api/invoices/order/:orderId
// @access Private
const getInvoicesByOrder = async (req, res, next) => {
  try {
    const invoices = await Invoice.find({ order: req.params.orderId }).sort({ type: 1 });

    res.json({ success: true, count: invoices.length, data: invoices });
  } catch (error) {
    next(error);
  }
};

// @desc   Get a single invoice by ID
// @route  GET /api/invoices/:id
// @access Private
const getInvoiceById = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id).populate('order');

    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Invoice not found' });
    }

    res.json({ success: true, data: invoice });
  } catch (error) {
    next(error);
  }
};

// @desc   Manually generate a specific document type for an order (Admin)
// @route  POST /api/invoices/generate
// @access Private/Admin
const generateDocument = async (req, res, next) => {
  try {
    const { orderId, type } = req.body;

    if (!Object.values(INVOICE_TYPE).includes(type)) {
      return res.status(400).json({
        success: false,
        message: `Invalid type. Must be one of: ${Object.values(INVOICE_TYPE).join(', ')}`,
      });
    }

    const invoice = await invoiceService.generateInvoice(orderId, type, req.user._id);
    res.status(201).json({ success: true, data: invoice });
  } catch (error) {
    next(error);
  }
};

// @desc   Get all invoices (Admin) with optional filters
// @route  GET /api/invoices
// @access Private/Admin
const getAllInvoices = async (req, res, next) => {
  try {
    const { type, page = 1, limit = 20 } = req.query;
    const filter = type ? { type } : {};

    const invoices = await Invoice.find(filter)
      .populate('order', 'orderNumber totalAmount status')
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    const total = await Invoice.countDocuments(filter);

    res.json({ success: true, count: invoices.length, total, data: invoices });
  } catch (error) {
    next(error);
  }
};

module.exports = { getInvoicesByOrder, getInvoiceById, generateDocument, getAllInvoices };

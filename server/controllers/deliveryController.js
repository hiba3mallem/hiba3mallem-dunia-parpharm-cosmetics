const Delivery = require('../models/Delivery');
const Order = require('../models/Order');
const { DELIVERY_STATUS, ORDER_STATUS } = require('../constants/enums');
const invoiceService = require('../services/invoice.service');

// @desc   Create delivery for an order (Admin)
// @route  POST /api/deliveries
// @access Private/Admin
const createDelivery = async (req, res, next) => {
  try {
    const { orderId, deliveryAgent, estimatedDeliveryDate, trackingNumber, notes } = req.body;

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    if (![ORDER_STATUS.CONFIRMED, ORDER_STATUS.PROCESSING].includes(order.status)) {
      return res.status(400).json({
        success: false,
        message: 'Order must be confirmed or processing before creating a delivery',
      });
    }

    // Check if delivery already exists
    const existing = await Delivery.findOne({ order: orderId });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Delivery already exists for this order' });
    }

    const delivery = await Delivery.create({
      order: orderId,
      deliveryAgent,
      estimatedDeliveryDate,
      trackingNumber,
      notes,
      status: DELIVERY_STATUS.ASSIGNED,
      statusHistory: [{ status: DELIVERY_STATUS.ASSIGNED, note: 'Delivery created and agent assigned' }],
    });

    // Update order status to processing
    order.status = ORDER_STATUS.PROCESSING;
    await order.save();

    res.status(201).json({ success: true, data: delivery });
  } catch (error) {
    next(error);
  }
};

// @desc   Get all deliveries (Admin)
// @route  GET /api/deliveries
// @access Private/Admin
const getAllDeliveries = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = status ? { status } : {};

    const deliveries = await Delivery.find(filter)
      .populate({ path: 'order', populate: { path: 'user', select: 'firstName lastName email phone' } })
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    const total = await Delivery.countDocuments(filter);

    res.json({ success: true, count: deliveries.length, total, data: deliveries });
  } catch (error) {
    next(error);
  }
};

// @desc   Get delivery for a specific order
// @route  GET /api/deliveries/order/:orderId
// @access Private
const getDeliveryByOrder = async (req, res, next) => {
  try {
    const delivery = await Delivery.findOne({ order: req.params.orderId }).populate('order');

    if (!delivery) {
      return res.status(404).json({ success: false, message: 'Delivery not found' });
    }

    // Customers can only see their own delivery
    const isAdmin = ['admin', 'super_admin'].includes(req.user.role);
    if (!isAdmin) {
      const order = await Order.findById(req.params.orderId);
      if (!order || order.user.toString() !== req.user._id.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized' });
      }
    }

    res.json({ success: true, data: delivery });
  } catch (error) {
    next(error);
  }
};

// @desc   Update delivery status (Admin)
// @route  PUT /api/deliveries/:id/status
// @access Private/Admin
const updateDeliveryStatus = async (req, res, next) => {
  try {
    const { status, note } = req.body;
    const validStatuses = Object.values(DELIVERY_STATUS);

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
      });
    }

    const delivery = await Delivery.findById(req.params.id).populate('order');
    if (!delivery) {
      return res.status(404).json({ success: false, message: 'Delivery not found' });
    }

    const prevStatus = delivery.status;
    delivery.status = status;
    delivery.statusHistory.push({ status, note });
    await delivery.save();

    // Sync order status with delivery milestones
    const order = await Order.findById(delivery.order._id);

    if (status === DELIVERY_STATUS.IN_TRANSIT && order.status !== ORDER_STATUS.SHIPPED) {
      order.status = ORDER_STATUS.SHIPPED;
      await order.save();
    }

    if (status === DELIVERY_STATUS.DELIVERED && order.status !== ORDER_STATUS.DELIVERED) {
      order.status = ORDER_STATUS.DELIVERED;
      await order.save();
      // Auto-generate BL + FACTURE (BC was created at order placement)
      await invoiceService.generateAllDocuments(order._id, req.user._id);
    }

    if (
      [DELIVERY_STATUS.FAILED, DELIVERY_STATUS.RETURNED].includes(status) &&
      order.status !== ORDER_STATUS.CANCELLED
    ) {
      // Don't auto-cancel, but flag it — admin can decide
    }

    res.json({ success: true, data: delivery });
  } catch (error) {
    next(error);
  }
};

module.exports = { createDelivery, getAllDeliveries, getDeliveryByOrder, updateDeliveryStatus };

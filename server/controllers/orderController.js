const Order = require('../models/Order');
const Product = require('../models/Product');
const { ORDER_STATUS, PAYMENT_METHOD } = require('../constants/enums');
const loyaltyService = require('../services/loyalty.service');
const invoiceService = require('../services/invoice.service');

// @desc   Create a new order
// @route  POST /api/orders
// @access Private
const createOrder = async (req, res, next) => {
  try {
    const { products, shippingAddress, paymentMethod, loyaltyPointsToRedeem = 0, notes } = req.body;

    if (!products || products.length === 0) {
      return res.status(400).json({ success: false, message: 'At least one product is required' });
    }

    if (!shippingAddress?.street || !shippingAddress?.city || !shippingAddress?.wilaya) {
      return res.status(400).json({ success: false, message: 'Shipping address is incomplete' });
    }

    let totalAmount = 0;
    const orderProducts = [];

    for (const item of products) {
      const product = await Product.findById(item.productId);
      if (!product || !product.isActive) {
        return res.status(404).json({ success: false, message: `Product ${item.productId} not found` });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for "${product.name.fr}". Available: ${product.stock}`,
        });
      }

      const unitPrice = product.discountPrice != null ? product.discountPrice : product.price;
      const subtotal = unitPrice * item.quantity;
      totalAmount += subtotal;

      orderProducts.push({
        product: item.productId,
        name: product.name,
        sku: product.sku,
        unitPrice,
        quantity: item.quantity,
        subtotal,
      });

      // Deduct stock
      product.stock -= item.quantity;
      await product.save();
    }

    // Handle loyalty redemption
    let discountAmount = 0;
    let loyaltyPointsUsed = 0;

    if (loyaltyPointsToRedeem > 0) {
      const redemption = await loyaltyService.redeemPoints(
        req.user._id,
        loyaltyPointsToRedeem,
        totalAmount,
        null // order not created yet — will update after
      );
      discountAmount = redemption.discountAmount;
      loyaltyPointsUsed = redemption.pointsRedeemed;
    }

    const finalTotal = Math.max(0, totalAmount - discountAmount);

    // Calculate points to earn on this order
    const loyaltyPointsEarned = await loyaltyService.calculateEarnedPoints(finalTotal);

    const order = await Order.create({
      user: req.user._id,
      products: orderProducts,
      shippingAddress,
      paymentMethod: paymentMethod || PAYMENT_METHOD.CASH_ON_DELIVERY,
      totalAmount: finalTotal,
      discountAmount,
      loyaltyPointsUsed,
      loyaltyPointsEarned,
      notes,
      status: ORDER_STATUS.PENDING,
    });

    // Generate the BC (Bon de Commande) immediately on order creation
    await invoiceService.generateInvoice(order._id, 'BC', req.user._id);

    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

// @desc   Get my orders
// @route  GET /api/orders/my-orders
// @access Private
const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    next(error);
  }
};

// @desc   Get single order (owner or admin)
// @route  GET /api/orders/:id
// @access Private
const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'firstName lastName email phone');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Customers can only view their own orders
    const isAdmin = ['admin', 'super_admin'].includes(req.user.role);
    if (!isAdmin && order.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};

// @desc   Cancel order (customer)
// @route  PUT /api/orders/:id/cancel
// @access Private
const cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    if (order.status === ORDER_STATUS.CANCELLED) {
      return res.status(400).json({ success: false, message: 'Order already cancelled' });
    }
    if ([ORDER_STATUS.SHIPPED, ORDER_STATUS.DELIVERED].includes(order.status)) {
      return res.status(400).json({ success: false, message: `Cannot cancel a ${order.status} order` });
    }

    // Restore stock
    for (const item of order.products) {
      await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
    }

    order.status = ORDER_STATUS.CANCELLED;
    await order.save();

    res.json({ success: true, message: 'Order cancelled', data: order });
  } catch (error) {
    next(error);
  }
};

// ─── ADMIN HANDLERS ───────────────────────────────────────────────────────────

// @desc   Get all orders (admin)
// @route  GET /api/orders
// @access Private/Admin
const getAllOrders = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = status ? { status } : {};

    const orders = await Order.find(filter)
      .populate('user', 'firstName lastName email phone')
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    const total = await Order.countDocuments(filter);

    res.json({
      success: true,
      count: orders.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: orders,
    });
  } catch (error) {
    next(error);
  }
};

// @desc   Update order status (admin)
// @route  PUT /api/orders/:id/status
// @access Private/Admin
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = Object.values(ORDER_STATUS);

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
      });
    }

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    const prevStatus = order.status;

    // Award loyalty points when confirming
    if (status === ORDER_STATUS.CONFIRMED && prevStatus === ORDER_STATUS.PENDING) {
      await loyaltyService.awardPoints(
        order.user,
        order.loyaltyPointsEarned,
        order._id,
        `Order ${order.orderNumber} confirmed`
      );
    }

    // Restore stock if cancelling from a non-cancelled state
    if (status === ORDER_STATUS.CANCELLED && prevStatus !== ORDER_STATUS.CANCELLED) {
      for (const item of order.products) {
        await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
      }
    }

    // Auto-generate all 3 documents when delivered
    if (status === ORDER_STATUS.DELIVERED && prevStatus !== ORDER_STATUS.DELIVERED) {
      await invoiceService.generateAllDocuments(order._id, req.user._id);
    }

    order.status = status;
    await order.save();

    res.json({ success: true, message: 'Order status updated', data: order });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
  getAllOrders,
  updateOrderStatus,
};

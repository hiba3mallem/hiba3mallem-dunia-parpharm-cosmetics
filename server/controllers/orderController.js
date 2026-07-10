const Order = require('../models/Order');
const Product = require('../models/Product');
const { AUDIT_ACTIONS, AUDIT_RESOURCES } = require('../constants');
const { createAuditLog } = require('../utils/auditLogger');

// @desc    Create a new order
// @route   POST /api/orders
// @access  Private

const createOrder = async (req, res) => {
    try {
        const { products, shippingAddress, phone } = req.body;

        // Validate input
        if (!products || products.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'At least one product is required'
            });
        }

        if (!shippingAddress) {
            return res.status(400).json({
                success: false,
                message: 'Shipping address is required'
            });
        }

        if (!phone) {
            return res.status(400).json({
                success: false,
                message: 'Phone number is required'
            });
        }


        let totalPrice = 0;
        const orderProducts = [];

        // Process each product
        for (const item of products) {
            const product = await Product.findById(item.productId);

            if (!product) {
                return res.status(404).json({
                    success: false,
                    message: `Product ${item.productId} not found`
                });
            }

            // Check stock
            if (product.stock < item.quantity) {
                return res.status(400).json({
                    success: false,
                    message: `Insufficient stock for ${product.name.en}. Available: ${product.stock}`
                });
            }

            // Calculate price
            const itemPrice = product.price * item.quantity;
            totalPrice += itemPrice;

            orderProducts.push({
                product: item.productId,
                quantity: item.quantity,
                price: product.price
            });

            // Reduce stock
            product.stock -= item.quantity;
            await product.save();
        }

        // Create order
        const order = await Order.create({
            user: req.user._id,
            products: orderProducts,
            totalPrice,
            shippingAddress,
            phone,
            status: 'pending'
        });

        await createAuditLog({
            req,
            action: AUDIT_ACTIONS.CREATE_ORDER,
            resource: AUDIT_RESOURCES.ORDER,
            resourceId: order._id,
            details: {
                totalPrice,
                productCount: orderProducts.length,
                phone
            }
        });

        // Populate product details for response
        await order.populate('products.product', 'name price image');

        res.status(201).json({
            success: true,
            message: 'Order created successfully',
            data: order
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get my orders
// @route   GET /api/orders/my-orders
// @access  Private

const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user._id })
            .populate('products.product', 'name price image')
            .sort({ orderDate: -1 });

        res.json({
            success: true,
            count: orders.length,
            data: orders
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Cancel order
// @route   PUT /api/orders/:id/cancel
// @access  Private

const cancelOrder = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        // Check if user owns this order
        if (order.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        // Check if already cancelled
        if (order.status === 'cancelled') {
            return res.status(400).json({
                success: false,
                message: 'Order already cancelled'
            });
        }

        // Can't cancel shipped or delivered orders
        if (order.status === 'shipped' || order.status === 'delivered') {
            return res.status(400).json({
                success: false,
                message: `Cannot cancel ${order.status} orders`
            });
        }

        // Return stock to products
        for (const item of order.products) {
            const product = await Product.findById(item.product);
            product.stock += item.quantity;
            await product.save();
        }

        // Update order status
        order.status = 'cancelled';
        await order.save();

        await createAuditLog({
            req,
            action: AUDIT_ACTIONS.CANCEL_ORDER,
            resource: AUDIT_RESOURCES.ORDER,
            resourceId: order._id,
            details: {
                cancelledBy: req.user._id,
                previousStatus: order.status
            }
        });

        res.json({
            success: true,
            message: 'Order cancelled successfully',
            data: order
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get all orders (Admin only)
// @route   GET /api/orders
// @access  Private/Admin

const getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find()
            .populate('user', 'name email phone')
            .populate('products.product', 'name price image')
            .sort({ orderDate: -1 });

        res.json({
            success: true,
            count: orders.length,
            data: orders
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Update order status (Admin only)
// @route   PUT /api/orders/:id/status
// @access  Private/Admin

const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;

        // Validate status
        const validStatuses = [
            'pending',
            'confirmed',
            'processing',
            'shipped',
            'delivered',
            'cancelled',
            'refunded'
        ];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
            });
        }

        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        // If cancelling, return stock to products
        if (status === 'cancelled' && order.status !== 'cancelled') {
            for (const item of order.products) {
                const product = await Product.findById(item.product);
                product.stock += item.quantity;
                await product.save();
            }
        }

        const previousStatus = order.status;
        order.status = status;
        await order.save();

        await createAuditLog({
            req,
            action: AUDIT_ACTIONS.UPDATE_ORDER,
            resource: AUDIT_RESOURCES.ORDER,
            resourceId: order._id,
            details: {
                previousStatus,
                newStatus: status,
                updatedBy: req.user._id
            }
        });

        await order.populate('user', 'name email');
        await order.populate('products.product', 'name price image');

        res.json({
            success: true,
            message: 'Order status updated',
            data: order
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    createOrder,
    getMyOrders,
    cancelOrder,
    getAllOrders,
    updateOrderStatus
};

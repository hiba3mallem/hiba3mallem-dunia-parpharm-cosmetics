const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/authMiddleware');
const { ROLES } = require('../constants');
const {
    createOrder,
    getMyOrders,
    cancelOrder,
    getAllOrders,
    updateOrderStatus
} = require('../controllers/orderController');

// Protected routes (logged in users)

/**
 * @swagger
 * /orders:
 *   post:
 *     summary: Create a new order
 *     description: Creates a new order for products. User must be logged in.
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - products
 *               - shippingAddress
 *               - paymentMethod
 *             properties:
 *               products:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     productId:
 *                       type: string
 *                     quantity:
 *                       type: number
 *                       minimum: 1
 *               shippingAddress:
 *                 type: string
 *               phone:
 *                 type: string
 *                 example: "+1234567890"
 *               paymentMethod:
 *                 type: string
 *                 enum: [credit_card, debit_card, paypal, bank_transfer]
 *     responses:
 *       201:
 *         description: Order created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Order created successfully"
 *                 data:
 *                   type: object
 *       400:
 *         description: Validation error or product not found
 *       401:
 *         description: Not authorized (no token)
 */
router.post('/', protect, createOrder);

/**
 * @swagger
 * /orders/my-orders:
 *   get:
 *     summary: Get current user's orders
 *     description: Returns all orders made by the logged-in user
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of user's orders
 *       401:
 *         description: Not authorized
 */
router.get('/', protect, getMyOrders);

/**
 * @swagger
 * /orders/{id}/cancel:
 *   put:
 *     summary: Cancel an order
 *     description: Cancels an existing order. Cannot cancel already shipped orders.
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The order ID to cancel
 *     responses:
 *       200:
 *         description: Order cancelled successfully
 *       400:
 *         description: Order already cancelled or already shipped
 *       401:
 *         description: Not authorized
 *       403:
 *         description: Not authorized (order belongs to another user)
 *       404:
 *         description: Order not found
 */
router.put('/:id/cancel', protect, cancelOrder);

// Admin only
/**
 * @swagger
 * /orders:
 *   get:
 *     summary: Get all orders (Admin, order manager, or accounting)
 *     description: Returns all orders from all users. Accessible by admin, order manager, or accounting.
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all orders
 *       403:
 *         description: Access required
 */
router.get('/', protect, restrictTo(ROLES.ADMIN, ROLES.GESTIONNAIRE_COMMANDES, ROLES.COMPTABILITE), getAllOrders);

/**
 * @swagger
 * /orders/{id}/status:
 *   put:
 *     summary: Update order status (Admin or order manager)
 *     description: Updates the status of an order. Accessible by admin or order manager.
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [pending, confirmed, shipped, delivered, cancelled]
 *     responses:
 *       200:
 *         description: Order status updated
 *       403:
 *         description: Access required
 *       404:
 *         description: Order not found
 */
router.put('/:id/status', protect, restrictTo(ROLES.ADMIN, ROLES.GESTIONNAIRE_COMMANDES), updateOrderStatus);

module.exports = router;

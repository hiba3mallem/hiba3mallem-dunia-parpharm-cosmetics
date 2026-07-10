const Invoice = require('../models/Invoice');
const Order = require('../models/Order');
const Delivery = require('../models/Delivery');
const { INVOICE_TYPE } = require('../constants/enums');
const { getSettings } = require('./loyalty.service');

/**
 * Generate the next sequential invoice number.
 * Format: BC-YYYY-NNNN | BL-YYYY-NNNN | FAC-YYYY-NNNN
 */
const generateInvoiceNumber = async (type) => {
  const prefix = type === INVOICE_TYPE.FACTURE ? 'FAC' : type; // BC, BL, FAC
  const year = new Date().getFullYear();
  const count = await Invoice.countDocuments({ type });
  const seq = String(count + 1).padStart(4, '0');
  return `${prefix}-${year}-${seq}`;
};

/**
 * Build the data snapshot for any invoice type.
 * Always reads from the already-created order and its populated fields.
 */
const buildInvoiceData = async (order, delivery = null) => {
  const settings = await getSettings();

  // Re-populate if needed
  await order.populate('user', 'firstName lastName email phone');

  const subtotal = order.products.reduce((s, i) => s + i.subtotal, 0);

  return {
    // Business info from settings
    businessName: settings.businessName,
    businessAddress: settings.businessAddress,
    businessPhone: settings.businessPhone,
    businessEmail: settings.businessEmail,
    taxNumber: settings.taxNumber,

    // Order info
    orderNumber: order.orderNumber,
    orderDate: order.createdAt,

    // Customer snapshot
    customer: {
      name: `${order.user.firstName} ${order.user.lastName}`,
      email: order.user.email,
      phone: order.user.phone || order.shippingAddress.phone,
    },

    // Shipping address snapshot
    shippingAddress: {
      street: order.shippingAddress.street,
      city: order.shippingAddress.city,
      wilaya: order.shippingAddress.wilaya,
      postalCode: order.shippingAddress.postalCode,
    },

    // Line items
    items: order.products.map((item) => ({
      name: item.name,
      sku: item.sku,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      subtotal: item.subtotal,
    })),

    // Totals
    subtotal,
    discountAmount: order.discountAmount || 0,
    loyaltyDiscount:
      order.loyaltyPointsUsed > 0
        ? order.loyaltyPointsUsed * settings.pointValueDZD
        : 0,
    totalAmount: order.totalAmount,
    paymentMethod: order.paymentMethod,

    // Delivery (for BL and FACTURE)
    ...(delivery && {
      deliveryDate: delivery.deliveredAt,
      deliveryAgent: delivery.deliveryAgent?.name || '',
      trackingNumber: delivery.trackingNumber,
    }),
  };
};

/**
 * Generate a single invoice for an order.
 * Idempotent — won't create a duplicate for the same order+type.
 *
 * @param {ObjectId|string} orderId
 * @param {string} type - INVOICE_TYPE value
 * @param {ObjectId} issuedBy - Admin user ID
 * @returns {Promise<Invoice>}
 */
const generateInvoice = async (orderId, type, issuedBy = null) => {
  // Idempotency check
  const existing = await Invoice.findOne({ order: orderId, type });
  if (existing) return existing;

  const order = await Order.findById(orderId).populate(
    'user',
    'firstName lastName email phone'
  );
  if (!order) throw new Error('Order not found');

  const delivery = await Delivery.findOne({ order: orderId });

  const invoiceNumber = await generateInvoiceNumber(type);
  const data = await buildInvoiceData(order, delivery);

  const invoice = await Invoice.create({
    order: orderId,
    type,
    number: invoiceNumber,
    issuedBy,
    data,
  });

  return invoice;
};

/**
 * Generate all three documents (BC, BL, FACTURE) for an order.
 * Called automatically when an order is marked as delivered.
 *
 * @param {ObjectId} orderId
 * @param {ObjectId} issuedBy
 * @returns {Promise<{ BC: Invoice, BL: Invoice, FACTURE: Invoice }>}
 */
const generateAllDocuments = async (orderId, issuedBy = null) => {
  const [bc, bl, facture] = await Promise.all([
    generateInvoice(orderId, INVOICE_TYPE.BC, issuedBy),
    generateInvoice(orderId, INVOICE_TYPE.BL, issuedBy),
    generateInvoice(orderId, INVOICE_TYPE.FACTURE, issuedBy),
  ]);

  return { BC: bc, BL: bl, FACTURE: facture };
};

module.exports = {
  generateInvoice,
  generateAllDocuments,
};

const mongoose = require('mongoose');
const { INVOICE_TYPE } = require('../constants/enums');

const invoiceSchema = new mongoose.Schema(
  {
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
    },
    type: {
      type: String,
      enum: Object.values(INVOICE_TYPE),
      required: true,
    },
    // Auto-generated readable number: BC-2024-0001, BL-2024-0001, FAC-2024-0001
    number: {
      type: String,
      unique: true,
    },
    issuedAt: {
      type: Date,
      default: Date.now,
    },
    issuedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    // Full data snapshot at the time of generation — immutable
    data: {
      // Order details
      orderNumber: String,
      orderDate: Date,
      // Customer snapshot
      customer: {
        name: String,
        email: String,
        phone: String,
      },
      // Delivery address snapshot
      shippingAddress: {
        street: String,
        city: String,
        wilaya: String,
        postalCode: String,
      },
      // Items snapshot
      items: [
        {
          name: { fr: String, en: String },
          sku: String,
          quantity: Number,
          unitPrice: Number,
          subtotal: Number,
        },
      ],
      // Totals
      subtotal: Number,
      discountAmount: Number,
      loyaltyDiscount: Number,
      totalAmount: Number,
      paymentMethod: String,
      // BL/FACTURE specific
      deliveryDate: Date,
      deliveryAgent: String,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Invoice', invoiceSchema);

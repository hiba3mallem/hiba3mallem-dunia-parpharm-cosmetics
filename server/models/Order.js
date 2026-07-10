const mongoose = require('mongoose');
const {
  ORDER_STATUS,
  PAYMENT_STATUS,
  PAYMENT_METHOD,
} = require('../constants/enums');

// ── Address snapshot (embedded at order time — never mutate later) ──
const addressSnapshotSchema = new mongoose.Schema(
  {
    label: String,
    street: { type: String, required: true },
    city: { type: String, required: true },
    wilaya: { type: String, required: true },
    postalCode: String,
    phone: String,
  },
  { _id: false }
);

// ── Single item snapshot ──
const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    // Snapshot fields — price as-at time of order, never changes
    name: {
      fr: String,
      en: String,
    },
    sku: String,
    unitPrice: { type: Number, required: true },  // Price per unit at order time
    quantity: {
      type: Number,
      required: true,
      min: [1, 'Quantity must be at least 1'],
    },
    subtotal: { type: Number, required: true }, // unitPrice * quantity
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    orderNumber: {
      type: String,
      unique: true,
    },
    products: [orderItemSchema],
    shippingAddress: {
      type: addressSnapshotSchema,
      required: true,
    },
    paymentMethod: {
      type: String,
      enum: Object.values(PAYMENT_METHOD),
      default: PAYMENT_METHOD.CASH_ON_DELIVERY,
    },
    paymentStatus: {
      type: String,
      enum: Object.values(PAYMENT_STATUS),
      default: PAYMENT_STATUS.PENDING,
    },
    status: {
      type: String,
      enum: Object.values(ORDER_STATUS),
      default: ORDER_STATUS.PENDING,
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    discountAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    loyaltyPointsUsed: {
      type: Number,
      default: 0,
      min: 0,
    },
    loyaltyPointsEarned: {
      type: Number,
      default: 0,
      min: 0,
    },
    notes: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true }
);

// Auto-generate readable order number before first save
orderSchema.pre('save', async function () {
  if (this.isNew) {
    this.orderNumber = `ORD-${Date.now()}-${Math.random()
      .toString(36)
      .substring(2, 8)
      .toUpperCase()}`;
  }
});

module.exports = mongoose.model('Order', orderSchema);

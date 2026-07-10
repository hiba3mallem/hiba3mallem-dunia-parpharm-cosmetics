const mongoose = require('mongoose');
const { DELIVERY_STATUS } = require('../constants/enums');

const deliverySchema = new mongoose.Schema(
  {
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
      unique: true, // One delivery record per order
    },
    status: {
      type: String,
      enum: Object.values(DELIVERY_STATUS),
      default: DELIVERY_STATUS.PENDING,
    },
    // Agent can be a User (with admin role) or just a name string
    deliveryAgent: {
      name: { type: String, trim: true },
      phone: { type: String, trim: true },
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
      },
    },
    trackingNumber: {
      type: String,
      trim: true,
      unique: true,
      sparse: true, // Allow null (not all deliveries have tracking)
    },
    estimatedDeliveryDate: {
      type: Date,
    },
    deliveredAt: {
      type: Date,
    },
    notes: {
      type: String,
      trim: true,
    },
    // History of status transitions
    statusHistory: [
      {
        status: { type: String, enum: Object.values(DELIVERY_STATUS) },
        changedAt: { type: Date, default: Date.now },
        note: { type: String },
      },
    ],
  },
  { timestamps: true }
);

// Automatically append to status history on status change
deliverySchema.pre('save', function () {
  if (this.isModified('status')) {
    this.statusHistory.push({ status: this.status });
    if (this.status === DELIVERY_STATUS.DELIVERED) {
      this.deliveredAt = new Date();
    }
  }
});

module.exports = mongoose.model('Delivery', deliverySchema);

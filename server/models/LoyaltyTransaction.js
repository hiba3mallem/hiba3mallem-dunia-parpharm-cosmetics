const mongoose = require('mongoose');
const { LOYALTY_TYPE } = require('../constants/enums');

const loyaltyTransactionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: Object.values(LOYALTY_TYPE),
      required: true,
    },
    points: {
      // Positive = earned/adjusted, negative values not allowed — use type=REDEEM instead
      type: Number,
      required: true,
      min: [1, 'Points must be at least 1'],
    },
    reason: {
      type: String,
      trim: true,
    },
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      default: null,
    },
    performedBy: {
      // For ADJUST type — admin who made the change
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('LoyaltyTransaction', loyaltyTransactionSchema);

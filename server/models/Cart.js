const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, 'Quantity must be at least 1'],
    },
    // Price snapshot at time of adding to cart (informational, re-checked at checkout)
    priceSnapshot: {
      type: Number,
      required: true,
    },
  },
  { _id: false }
);

const cartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true, // One cart per user
    },
    items: [cartItemSchema],
    // Optional: track if a loyalty redemption has been applied
    loyaltyPointsToRedeem: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

// Virtual: computed cart total
cartSchema.virtual('total').get(function () {
  return this.items.reduce(
    (sum, item) => sum + item.priceSnapshot * item.quantity,
    0
  );
});

cartSchema.set('toJSON', { virtuals: true });
cartSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Cart', cartSchema);

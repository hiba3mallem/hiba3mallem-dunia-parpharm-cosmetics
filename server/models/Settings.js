const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema(
  {
    // Singleton identifier
    key: {
      type: String,
      default: 'global',
      unique: true,
    },
    // Loyalty: how many points are earned per 100 DZD spent
    loyaltyRate: {
      type: Number,
      default: 1,
      min: 0,
    },
    // Minimum points needed before a customer can redeem
    minRedeemPoints: {
      type: Number,
      default: 100,
      min: 0,
    },
    // How much is 1 loyalty point worth in DZD
    pointValueDZD: {
      type: Number,
      default: 1,
      min: 0,
    },
    // Maximum discount from loyalty points (percent of order total)
    maxLoyaltyDiscountPercent: {
      type: Number,
      default: 10,
      min: 0,
      max: 100,
    },
    // Contact info for documents
    businessName: {
      type: String,
      default: 'Dunia Parpharm & Cosmetics',
    },
    businessAddress: {
      type: String,
      default: '',
    },
    businessPhone: {
      type: String,
      default: '',
    },
    businessEmail: {
      type: String,
      default: '',
    },
    taxNumber: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Settings', settingsSchema);

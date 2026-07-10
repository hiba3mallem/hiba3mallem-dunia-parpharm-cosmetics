const User = require('../models/User');
const LoyaltyTransaction = require('../models/LoyaltyTransaction');
const Settings = require('../models/Settings');
const { LOYALTY_TYPE } = require('../constants/enums');

/**
 * Get or create the global settings document.
 */
const getSettings = async () => {
  let settings = await Settings.findOne({ key: 'global' });
  if (!settings) {
    settings = await Settings.create({ key: 'global' });
  }
  return settings;
};

/**
 * Calculate how many loyalty points to award for a given order total.
 * Formula: floor(totalAmount / 100) * loyaltyRate
 *
 * @param {number} totalAmount - Order total in DZD
 * @returns {number} Points to award
 */
const calculateEarnedPoints = async (totalAmount) => {
  const settings = await getSettings();
  return Math.floor(totalAmount / 100) * settings.loyaltyRate;
};

/**
 * Award loyalty points to a user on order confirmation.
 * Creates a LoyaltyTransaction and increments user.loyaltyPoints.
 *
 * @param {ObjectId} userId
 * @param {number} points
 * @param {ObjectId} orderId
 * @param {string} reason
 */
const awardPoints = async (userId, points, orderId, reason = 'Order confirmed') => {
  if (points <= 0) return;

  await LoyaltyTransaction.create({
    user: userId,
    type: LOYALTY_TYPE.EARN,
    points,
    reason,
    order: orderId,
  });

  await User.findByIdAndUpdate(userId, { $inc: { loyaltyPoints: points } });
};

/**
 * Redeem loyalty points at checkout.
 * Validates the user has enough points and the redemption is within limits.
 *
 * @param {ObjectId} userId
 * @param {number} pointsToRedeem
 * @param {number} orderTotal - Current order total (before discount)
 * @param {ObjectId} orderId
 * @returns {{ discountAmount: number, pointsRedeemed: number }}
 */
const redeemPoints = async (userId, pointsToRedeem, orderTotal, orderId) => {
  if (pointsToRedeem <= 0) return { discountAmount: 0, pointsRedeemed: 0 };

  const settings = await getSettings();
  const user = await User.findById(userId);

  if (user.loyaltyPoints < settings.minRedeemPoints) {
    throw new Error(
      `You need at least ${settings.minRedeemPoints} points to redeem. You have ${user.loyaltyPoints}.`
    );
  }

  if (user.loyaltyPoints < pointsToRedeem) {
    throw new Error(
      `Insufficient loyalty points. Available: ${user.loyaltyPoints}, Requested: ${pointsToRedeem}`
    );
  }

  // Calculate discount amount from points
  let discountAmount = pointsToRedeem * settings.pointValueDZD;

  // Cap at maxLoyaltyDiscountPercent of order total
  const maxDiscount = (orderTotal * settings.maxLoyaltyDiscountPercent) / 100;
  if (discountAmount > maxDiscount) {
    discountAmount = maxDiscount;
    // Recalculate actual points used
    pointsToRedeem = Math.ceil(discountAmount / settings.pointValueDZD);
  }

  await LoyaltyTransaction.create({
    user: userId,
    type: LOYALTY_TYPE.REDEEM,
    points: pointsToRedeem,
    reason: 'Loyalty points redeemed at checkout',
    order: orderId,
  });

  await User.findByIdAndUpdate(userId, {
    $inc: { loyaltyPoints: -pointsToRedeem },
  });

  return { discountAmount, pointsRedeemed: pointsToRedeem };
};

/**
 * Manual admin adjustment of loyalty points.
 *
 * @param {ObjectId} targetUserId
 * @param {number} points - Can be positive (add) or negative (subtract)
 * @param {string} reason
 * @param {ObjectId} adminId
 */
const adjustPoints = async (targetUserId, points, reason, adminId) => {
  const absPoints = Math.abs(points);
  const type = points > 0 ? LOYALTY_TYPE.EARN : LOYALTY_TYPE.REDEEM;

  await LoyaltyTransaction.create({
    user: targetUserId,
    type,
    points: absPoints,
    reason: reason || 'Manual admin adjustment',
    performedBy: adminId,
  });

  await User.findByIdAndUpdate(targetUserId, {
    $inc: { loyaltyPoints: points },
  });
};

/**
 * Get loyalty balance and history for a user.
 */
const getUserLoyaltySummary = async (userId) => {
  const user = await User.findById(userId).select('loyaltyPoints');
  const history = await LoyaltyTransaction.find({ user: userId })
    .populate('order', 'orderNumber totalAmount')
    .sort({ createdAt: -1 })
    .limit(50);

  return {
    balance: user.loyaltyPoints,
    history,
  };
};

module.exports = {
  calculateEarnedPoints,
  awardPoints,
  redeemPoints,
  adjustPoints,
  getUserLoyaltySummary,
  getSettings,
};

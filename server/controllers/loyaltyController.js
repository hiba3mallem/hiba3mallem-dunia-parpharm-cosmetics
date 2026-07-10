const loyaltyService = require('../services/loyalty.service');
const User = require('../models/User');
const { LOYALTY_TYPE } = require('../constants/enums');

// @desc   Get my loyalty summary (balance + history)
// @route  GET /api/loyalty/me
// @access Private
const getMyLoyalty = async (req, res, next) => {
  try {
    const summary = await loyaltyService.getUserLoyaltySummary(req.user._id);
    res.json({ success: true, data: summary });
  } catch (error) {
    next(error);
  }
};

// @desc   Get loyalty summary for any user (Admin)
// @route  GET /api/loyalty/user/:userId
// @access Private/Admin
const getUserLoyalty = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    const summary = await loyaltyService.getUserLoyaltySummary(req.params.userId);
    res.json({ success: true, data: summary });
  } catch (error) {
    next(error);
  }
};

// @desc   Manually adjust loyalty points for a user (Admin)
// @route  POST /api/loyalty/adjust
// @access Private/Admin
const adjustLoyaltyPoints = async (req, res, next) => {
  try {
    const { userId, points, reason } = req.body;

    if (!userId || points === undefined) {
      return res.status(400).json({ success: false, message: 'userId and points are required' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Prevent negative balance
    if (points < 0 && user.loyaltyPoints < Math.abs(points)) {
      return res.status(400).json({
        success: false,
        message: `Cannot deduct ${Math.abs(points)} points. User only has ${user.loyaltyPoints}.`,
      });
    }

    await loyaltyService.adjustPoints(userId, points, reason, req.user._id);

    const updatedUser = await User.findById(userId).select('loyaltyPoints');
    res.json({
      success: true,
      message: `${points > 0 ? 'Added' : 'Deducted'} ${Math.abs(points)} loyalty points`,
      data: { userId, newBalance: updatedUser.loyaltyPoints },
    });
  } catch (error) {
    next(error);
  }
};

// @desc   Get loyalty settings
// @route  GET /api/loyalty/settings
// @access Private/Admin
const getLoyaltySettings = async (req, res, next) => {
  try {
    const settings = await loyaltyService.getSettings();
    res.json({ success: true, data: settings });
  } catch (error) {
    next(error);
  }
};

module.exports = { getMyLoyalty, getUserLoyalty, adjustLoyaltyPoints, getLoyaltySettings };

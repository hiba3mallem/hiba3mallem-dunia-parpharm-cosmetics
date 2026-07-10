const User = require('../models/User');
const Order = require('../models/Order');
const { ROLES } = require('../constants/enums');

// @desc   Get all customers (Admin)
// @route  GET /api/admin/users
// @access Private/Admin
const getAllUsers = async (req, res, next) => {
  try {
    const { role, isBanned, search, page = 1, limit = 20 } = req.query;
    const filter = {};

    if (role) filter.role = role;
    if (isBanned !== undefined) filter.isBanned = isBanned === 'true';
    if (search) {
      filter.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    const total = await User.countDocuments(filter);

    res.json({ success: true, count: users.length, total, data: users });
  } catch (error) {
    next(error);
  }
};

// @desc   Get single user details (Admin)
// @route  GET /api/admin/users/:id
// @access Private/Admin
const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    // Include order count summary
    const orderCount = await Order.countDocuments({ user: req.params.id });
    res.json({ success: true, data: { ...user.toObject(), orderCount } });
  } catch (error) {
    next(error);
  }
};

// @desc   Update user role (Super Admin only)
// @route  PATCH /api/admin/users/:id/role
// @access Private/SuperAdmin
const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!Object.values(ROLES).includes(role)) {
      return res.status(400).json({
        success: false,
        message: `Invalid role. Must be one of: ${Object.values(ROLES).join(', ')}`,
      });
    }

    // Only super_admin can assign admin/super_admin roles
    if (role !== ROLES.CLIENT && req.user.role !== ROLES.SUPER_ADMIN) {
      return res.status(403).json({
        success: false,
        message: 'Only super admins can assign admin roles',
      });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select('-password');

    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

// @desc   Ban or unban a user (Admin)
// @route  PATCH /api/admin/users/:id/ban
// @access Private/Admin
const toggleBanUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Cannot ban other admins unless super_admin
    if (user.role !== ROLES.CLIENT && req.user.role !== ROLES.SUPER_ADMIN) {
      return res.status(403).json({
        success: false,
        message: 'Cannot ban admin users',
      });
    }

    user.isBanned = !user.isBanned;
    await user.save();

    res.json({
      success: true,
      message: `User has been ${user.isBanned ? 'banned' : 'unbanned'}`,
      data: { _id: user._id, email: user.email, isBanned: user.isBanned },
    });
  } catch (error) {
    next(error);
  }
};

// @desc   Get dashboard stats (Admin)
// @route  GET /api/admin/stats
// @access Private/Admin
const getDashboardStats = async (req, res, next) => {
  try {
    const [totalUsers, totalOrders, totalRevenue, recentOrders] = await Promise.all([
      User.countDocuments({ role: ROLES.CLIENT }),
      Order.countDocuments(),
      Order.aggregate([
        { $match: { status: { $in: ['confirmed', 'processing', 'shipped', 'delivered'] } } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } },
      ]),
      Order.find()
        .populate('user', 'firstName lastName email')
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    res.json({
      success: true,
      data: {
        totalUsers,
        totalOrders,
        totalRevenue: totalRevenue[0]?.total || 0,
        recentOrders,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllUsers, getUserById, updateUserRole, toggleBanUser, getDashboardStats };

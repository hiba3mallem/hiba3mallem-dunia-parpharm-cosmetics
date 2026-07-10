const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/authMiddleware');
const {
  getAllUsers,
  getUserById,
  updateUserRole,
  toggleBanUser,
  getDashboardStats,
} = require('../controllers/adminController');

// All admin routes require authentication + admin/super_admin role
router.use(protect, restrictTo('admin', 'super_admin'));

router.get('/stats', getDashboardStats);
router.get('/users', getAllUsers);
router.get('/users/:id', getUserById);
router.patch('/users/:id/ban', toggleBanUser);

// Role update: additional check inside controller (super_admin only for promoting)
router.patch('/users/:id/role', updateUserRole);

module.exports = router;

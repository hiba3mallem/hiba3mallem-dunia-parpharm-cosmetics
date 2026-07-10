const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/authMiddleware');
const { ROLES } = require('../constants');
const { getAuditLogs } = require('../controllers/auditController');

// Admin-only: get audit logs
router.get('/', protect, restrictTo(ROLES.ADMIN), getAuditLogs);

module.exports = router;

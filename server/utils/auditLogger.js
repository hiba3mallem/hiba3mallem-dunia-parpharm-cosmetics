const AuditLog = require('../models/AuditLog');

const createAuditLog = async ({ req, action, resource, resourceId = null, details = {} }) => {
  try {
    await AuditLog.create({
      user: req.user ? req.user._id : null,
      action,
      resource,
      resourceId,
      details,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      route: req.originalUrl
    });
  } catch (error) {
    console.error('Audit log failed:', error.message);
  }
};

module.exports = { createAuditLog };

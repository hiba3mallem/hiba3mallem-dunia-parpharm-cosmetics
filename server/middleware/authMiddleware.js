const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Protect routes - check if user is logged in
const protect = async (req, res, next) => {
    try {
        let token;
        
        // Get token from header
        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }
        
        if (!token) {
            return res.status(401).json({ 
                success: false, 
                message: 'Not authorized. Please login first.' 
            });
        }
        
        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Get user from token (exclude password)
        req.user = await User.findById(decoded.id).select('-password');
        
        if (!req.user) {
            return res.status(401).json({ 
                success: false, 
                message: 'User not found' 
            });
        }
        
        // Check if user is banned
        if (req.user.isBanned) {
            return res.status(403).json({ 
                success: false, 
                message: 'Your account has been banned' 
            });
        }
        
        next();
    } catch (error) {
        return res.status(401).json({ 
            success: false, 
            message: 'Not authorized', 
            error: error.message 
        });
    }
};

// Restrict to specific roles
const restrictTo = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ 
                success: false, 
                message: `You don't have permission. ${roles.join(' or ')} role required.` 
            });
        }
        next();
    };
};

module.exports = { protect, restrictTo };
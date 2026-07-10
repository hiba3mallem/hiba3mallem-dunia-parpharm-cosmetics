const Review = require('../models/Review');
const { ROLES, AUDIT_ACTIONS, AUDIT_RESOURCES } = require('../constants');
const { createAuditLog } = require('../utils/auditLogger');

const createReview = async (req, res) => {
    try {
        const { rating, comment } = req.body;

        if (!rating || rating < 1 || rating > 5) {
            return res.status(400).json({
                success: false,
                message: 'Rating must be a number between 1 and 5'
            });
        }

        const review = await Review.create({
            user: req.user._id,
            rating,
            comment
        });

        await review.populate('user', 'name');

        await createAuditLog({
            req,
            action: AUDIT_ACTIONS.CREATE,
            resource: AUDIT_RESOURCES.REVIEW,
            resourceId: review._id,
            details: {
                rating: review.rating,
                createdBy: req.user._id
            }
        });

        res.status(201).json({
            success: true,
            data: review
        });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

const deleteReview = async (req, res) => {
    try {
        const review = await Review.findById(req.params.id);

        if (!review) {
            return res.status(404).json({ success: false, message: 'Review not found' });
        }

        const isOwner = review.user.toString() === req.user._id.toString();
        const isAdmin = req.user.role === ROLES.ADMIN;
        const isReviewManager = req.user.role === ROLES.RESPONSABLE_DES_AVIS;

        if (!isOwner && !isAdmin && !isReviewManager) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to delete this review'
            });
        }

        await review.deleteOne();

        await createAuditLog({
            req,
            action: AUDIT_ACTIONS.DELETE,
            resource: AUDIT_RESOURCES.REVIEW,
            resourceId: review._id,
            details: {
                deletedBy: req.user._id
            }
        });

        res.json({
            success: true,
            message: 'Review deleted successfully'
        });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

const getReviews = async (req, res) => {
    try {
        const reviews = await Review.find({ status: 'approved' })
            .populate('user', 'name')
            .sort('-createdAt');

        await createAuditLog({
            req,
            action: AUDIT_ACTIONS.VIEW,
            resource: AUDIT_RESOURCES.REVIEW,
            details: {
                filter: 'approved'
            }
        });

        res.json({
            success: true,
            count: reviews.length,
            data: reviews
        });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

const getMyReviews = async (req, res) => {
    try {
        const reviews = await Review.find({ user: req.user._id })
            .populate('user', 'name')
            .sort('-createdAt');

        await createAuditLog({
            req,
            action: AUDIT_ACTIONS.VIEW,
            resource: AUDIT_RESOURCES.REVIEW,
            resourceId: req.user._id,
            details: {
                user: req.user._id
            }
        });

        res.json({
            success: true,
            count: reviews.length,
            data: reviews
        });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

const updateReviewStatus = async (req, res) => {
    try {
        const validStatuses = ['pending', 'approved', 'rejected'];
        const status = req.body.status;

        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: `Status must be one of: ${validStatuses.join(', ')}`
            });
        }

        const review = await Review.findById(req.params.id);

        if (!review) {
            return res.status(404).json({ success: false, message: 'Review not found' });
        }

        review.status = status;
        await review.save();

        await createAuditLog({
            req,
            action: status === 'approved' ? AUDIT_ACTIONS.APPROVE : AUDIT_ACTIONS.REJECT,
            resource: AUDIT_RESOURCES.REVIEW,
            resourceId: review._id,
            details: {
                status,
                updatedBy: req.user._id
            }
        });

        await review.populate('user', 'name email');

        res.json({
            success: true,
            data: review
        });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

const getAllReviews = async (req, res) => {
    try {
        const reviews = await Review.find()
            .populate('user', 'name email')
            .sort('-createdAt');

        res.json({
            success: true,
            count: reviews.length,
            data: reviews
        });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

module.exports = {
    createReview,
    deleteReview,
    getReviews,
    getMyReviews,
    getAllReviews,
    updateReviewStatus
};

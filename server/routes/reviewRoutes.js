const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/authMiddleware');
const { ROLES } = require('../constants');
const {
    createReview,
    deleteReview,
    getReviews,
    getMyReviews,
    getAllReviews,
    updateReviewStatus
} = require('../controllers/reviewController');

// Public route to get all approved reviews
router.get('/', getReviews);

// Private route to create a review
router.post('/', protect, createReview);
// Private route to get reviews created by the logged-in client user
router.get('/my-reviews', protect, restrictTo(ROLES.CLIENT), getMyReviews);
// Private route to delete review by owner or admin
router.delete('/:id', protect, deleteReview);

// Admin-only route to get all reviews
router.get('/admin', protect, restrictTo(ROLES.ADMIN, ROLES.RESPONSABLE_DES_AVIS), getAllReviews);

// Admin-only route to update review approval status
router.put('/:id', protect, restrictTo(ROLES.ADMIN, ROLES.RESPONSABLE_DES_AVIS), updateReviewStatus);

module.exports = router;

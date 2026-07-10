const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
    getFavoriteList,
    addFavoriteProduct,
    removeFavoriteProduct
} = require('../controllers/favoriteController');

// Private route to get favorite products for current user
router.get('/', protect, getFavoriteList);

// Private route to add a product to favorites
router.post('/:id', protect, addFavoriteProduct);

// Private route to remove a product from favorites
router.delete('/:id', protect, removeFavoriteProduct);

module.exports = router;

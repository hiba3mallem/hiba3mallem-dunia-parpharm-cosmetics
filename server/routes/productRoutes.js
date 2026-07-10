const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/authMiddleware');
const { ROLES } = require('../constants');
const {
    createProduct,
    getAllProducts,
    getProductById,
    updateProduct,
    deleteProduct,

} = require('../controllers/productController');

//@desc    Create a new product
// @route   POST /api/products
// @access  Private (Admin only)
router.post('/', protect, restrictTo(ROLES.ADMIN), createProduct);


//@desc    Get all products
// @route   GET /api/products
// @access  Public
router.get('/', getAllProducts);

//@desc    Get single product
// @route   GET /api/products/:id
// @access  Public
router.get('/:id', getProductById);

//@desc    Update product
// @route   PUT /api/products/:id
// @access  Private (Admin or stock manager)
router.put('/:id', protect, restrictTo(ROLES.ADMIN, ROLES.RESPONSABLE_DE_STOCK), updateProduct);

//@desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private (Admin only)
router.delete('/:id', protect, restrictTo(ROLES.ADMIN), deleteProduct);

module.exports = router; 
const Product = require('../models/Product');
const { ROLES, AUDIT_ACTIONS, AUDIT_RESOURCES } = require('../constants');
const { createAuditLog } = require('../utils/auditLogger');

// @desc    Create new product
// @route   POST /api/products
// @access  Private (Admin only)


const createProduct = async (req, res) => {
    try {
        // only admins can create products
        if (req.user.role !== ROLES.ADMIN) {
            return res.status(403).json({
                success: false,
                message: 'Only admins can create products'
            });
        }

        const product = await Product.create(req.body);

        await createAuditLog({
            req,
            action: AUDIT_ACTIONS.CREATE_PRODUCT,
            resource: AUDIT_RESOURCES.PRODUCT,
            resourceId: product._id,
            details: {
                productName: product.name,
                createdBy: req.user._id
            }
        });

        res.status(201).json({
            success: true,
            message: 'Product created successfully',
            data: product
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get all products (with filters)
// @route   GET /api/products
// @access  Public


const getAllProducts = async (req, res) => {
    try {
        const { minPrice, maxPrice, search, inStock } = req.query;

        let query = {};

        if (minPrice || maxPrice) {
            query.price = {};
            if (minPrice) query.price.$gte = Number(minPrice);
            if (maxPrice) query.price.$lte = Number(maxPrice);
        }

        if (inStock === 'true') {
            query.stock = { $gt: 0 };
        }

        if (search) {
            query.$or = [
                { 'name.fr': { $regex: search, $options: 'i' } },
                { 'name.en': { $regex: search, $options: 'i' } }
            ];
        }

        const products = await Product.find(query)
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: products.length,
            data: products
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};




// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public

const getProductById = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        res.json({
            success: true,
            data: product
        });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};



// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private (Admin only)

const updateProduct = async (req, res) => {
    try {
        let product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        if (req.user.role === ROLES.RESPONSABLE_DE_STOCK) {
            const allowedFields = ['stock'];
            const updateKeys = Object.keys(req.body);
            const invalidField = updateKeys.find(key => !allowedFields.includes(key));

            if (invalidField) {
                return res.status(403).json({
                    success: false,
                    message: 'Responsable de stock can only update stock'
                });
            }
        } else if (req.user.role !== ROLES.ADMIN) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update this product'
            });
        }

        product = await Product.findByIdAndUpdate(
            req.params.id,
            { ...req.body, updatedAt: Date.now() },
            {
                returnDocument: 'after',
                runValidators: true
            }
        );

        await createAuditLog({
            req,
            action: AUDIT_ACTIONS.UPDATE_PRODUCT,
            resource: AUDIT_RESOURCES.PRODUCT,
            resourceId: product._id,
            details: {
                updatedBy: req.user._id,
                update: req.body
            }
        });

        res.json({
            success: true,
            data: product
        });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};



//@desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private (Admin only)

const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        if (req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to delete this product'
            });
        }

        await product.deleteOne();

        await createAuditLog({
            req,
            action: AUDIT_ACTIONS.DELETE_PRODUCT,
            resource: AUDIT_RESOURCES.PRODUCT,
            resourceId: product._id,
            details: {
                deletedBy: req.user._id,
                productName: product.name
            }
        });

        res.json({
            success: true,
            message: 'Product deleted successfully'
        });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};




module.exports = { createProduct, getAllProducts, getProductById, updateProduct, deleteProduct };
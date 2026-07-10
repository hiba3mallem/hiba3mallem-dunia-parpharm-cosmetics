const Favorite = require('../models/Favorite');
const Product = require('../models/Product');
const { AUDIT_ACTIONS, AUDIT_RESOURCES } = require('../constants');
const { createAuditLog } = require('../utils/auditLogger');

const getFavoriteList = async (req, res) => {
    try {
        const favorite = await Favorite.findOne({ user: req.user._id })
            .populate('products', 'name price images stock');

        await createAuditLog({
            req,
            action: AUDIT_ACTIONS.VIEW,
            resource: AUDIT_RESOURCES.FAVORITE,
            details: {
                user: req.user._id
            }
        });

        res.json({
            success: true,
            data: favorite ? favorite.products : []
        });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

const addFavoriteProduct = async (req, res) => {
    try {
        const productId = req.params.id;

        if (!productId) {
            return res.status(400).json({ success: false, message: 'Product ID is required' });
        }

        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        let favorite = await Favorite.findOne({ user: req.user._id });

        if (!favorite) {
            favorite = await Favorite.create({ user: req.user._id, products: [productId] });
        } else {
            if (favorite.products.includes(productId)) {
                return res.status(400).json({ success: false, message: 'Product already in favorites' });
            }
            favorite.products.push(productId);
            await favorite.save();
        }

        await favorite.populate('products', 'name price images stock');

        await createAuditLog({
            req,
            action: AUDIT_ACTIONS.CREATE,
            resource: AUDIT_RESOURCES.FAVORITE,
            resourceId: favorite._id,
            details: {
                addedProduct: productId
            }
        });

        res.status(201).json({
            success: true,
            data: favorite.products
        });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

const removeFavoriteProduct = async (req, res) => {
    try {
        const favorite = await Favorite.findOne({ user: req.user._id });

        if (!favorite) {
            return res.status(404).json({ success: false, message: 'Favorite list not found' });
        }

        const productId = req.params.id;
        const index = favorite.products.findIndex(p => p.toString() === productId);

        if (index === -1) {
            return res.status(404).json({ success: false, message: 'Product not in favorites' });
        }

        favorite.products.splice(index, 1);
        await favorite.save();

        await favorite.populate('products', 'name price images stock');

        await createAuditLog({
            req,
            action: AUDIT_ACTIONS.DELETE,
            resource: AUDIT_RESOURCES.FAVORITE,
            resourceId: favorite._id,
            details: {
                removedProduct: productId
            }
        });

        res.json({
            success: true,
            data: favorite.products
        });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

module.exports = { getFavoriteList, addFavoriteProduct, removeFavoriteProduct };
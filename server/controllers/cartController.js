const Cart = require('../models/Cart');
const Product = require('../models/Product');

// Helper: build or get cart for current user
const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId }).populate(
    'items.product',
    'name price discountPrice stock images isActive'
  );
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }
  return cart;
};

// @desc   Get current user's cart
// @route  GET /api/cart
// @access Private
const getCart = async (req, res, next) => {
  try {
    const cart = await getOrCreateCart(req.user._id);
    res.json({ success: true, data: cart });
  } catch (error) {
    next(error);
  }
};

// @desc   Add item to cart (or increase quantity)
// @route  POST /api/cart/add
// @access Private
const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body;

    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    if (product.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: `Only ${product.stock} unit(s) in stock`,
      });
    }

    const effectivePrice =
      product.discountPrice != null ? product.discountPrice : product.price;

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    const existingIndex = cart.items.findIndex(
      (i) => i.product.toString() === productId
    );

    if (existingIndex > -1) {
      cart.items[existingIndex].quantity += quantity;
      cart.items[existingIndex].priceSnapshot = effectivePrice;
    } else {
      cart.items.push({ product: productId, quantity, priceSnapshot: effectivePrice });
    }

    await cart.save();
    await cart.populate('items.product', 'name price discountPrice images');
    res.json({ success: true, data: cart });
  } catch (error) {
    next(error);
  }
};

// @desc   Update item quantity in cart
// @route  PUT /api/cart/update
// @access Private
const updateCartItem = async (req, res, next) => {
  try {
    const { productId, quantity } = req.body;

    if (quantity < 1) {
      return res.status(400).json({ success: false, message: 'Quantity must be at least 1' });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ success: false, message: 'Cart not found' });
    }

    const index = cart.items.findIndex((i) => i.product.toString() === productId);
    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Item not in cart' });
    }

    // Check stock
    const product = await Product.findById(productId);
    if (!product || product.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: `Only ${product?.stock || 0} unit(s) available`,
      });
    }

    cart.items[index].quantity = quantity;
    await cart.save();
    await cart.populate('items.product', 'name price discountPrice images');
    res.json({ success: true, data: cart });
  } catch (error) {
    next(error);
  }
};

// @desc   Remove item from cart
// @route  DELETE /api/cart/remove/:productId
// @access Private
const removeFromCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ success: false, message: 'Cart not found' });
    }

    cart.items = cart.items.filter(
      (i) => i.product.toString() !== req.params.productId
    );
    await cart.save();
    await cart.populate('items.product', 'name price discountPrice images');
    res.json({ success: true, data: cart });
  } catch (error) {
    next(error);
  }
};

// @desc   Clear entire cart
// @route  DELETE /api/cart/clear
// @access Private
const clearCart = async (req, res, next) => {
  try {
    await Cart.findOneAndUpdate(
      { user: req.user._id },
      { items: [], loyaltyPointsToRedeem: 0 }
    );
    res.json({ success: true, message: 'Cart cleared' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getCart, addToCart, updateCartItem, removeFromCart, clearCart };

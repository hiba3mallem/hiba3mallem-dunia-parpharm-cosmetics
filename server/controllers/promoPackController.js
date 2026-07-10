const PromoPack = require('../models/PromoPack');

// @desc   Get all active promo packs
// @route  GET /api/promo-packs
// @access Public
const getAllPromoPacks = async (req, res, next) => {
  try {
    const now = new Date();
    const { includeInactive } = req.query;

    const filter = includeInactive
      ? {}
      : {
          isActive: true,
          validFrom: { $lte: now },
          $or: [{ validTo: null }, { validTo: { $gte: now } }],
        };

    const packs = await PromoPack.find(filter)
      .populate('products.product', 'name price discountPrice images')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: packs.length, data: packs });
  } catch (error) {
    next(error);
  }
};

// @desc   Get single promo pack
// @route  GET /api/promo-packs/:id
// @access Public
const getPromoPackById = async (req, res, next) => {
  try {
    const pack = await PromoPack.findById(req.params.id).populate(
      'products.product',
      'name price discountPrice images stock'
    );

    if (!pack) {
      return res.status(404).json({ success: false, message: 'Promo pack not found' });
    }

    res.json({ success: true, data: pack });
  } catch (error) {
    next(error);
  }
};

// @desc   Create promo pack (Admin)
// @route  POST /api/promo-packs
// @access Private/Admin
const createPromoPack = async (req, res, next) => {
  try {
    const pack = await PromoPack.create(req.body);
    res.status(201).json({ success: true, data: pack });
  } catch (error) {
    next(error);
  }
};

// @desc   Update promo pack (Admin)
// @route  PUT /api/promo-packs/:id
// @access Private/Admin
const updatePromoPack = async (req, res, next) => {
  try {
    const pack = await PromoPack.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!pack) {
      return res.status(404).json({ success: false, message: 'Promo pack not found' });
    }
    res.json({ success: true, data: pack });
  } catch (error) {
    next(error);
  }
};

// @desc   Delete promo pack (Admin)
// @route  DELETE /api/promo-packs/:id
// @access Private/Admin
const deletePromoPack = async (req, res, next) => {
  try {
    const pack = await PromoPack.findByIdAndDelete(req.params.id);
    if (!pack) {
      return res.status(404).json({ success: false, message: 'Promo pack not found' });
    }
    res.json({ success: true, message: 'Promo pack deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllPromoPacks,
  getPromoPackById,
  createPromoPack,
  updatePromoPack,
  deletePromoPack,
};

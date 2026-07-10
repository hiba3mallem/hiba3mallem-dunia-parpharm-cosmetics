const Address = require('../models/Address');

// @desc   Get all addresses for current user
// @route  GET /api/addresses
// @access Private
const getMyAddresses = async (req, res, next) => {
  try {
    const addresses = await Address.find({ user: req.user._id }).sort({
      isDefault: -1,
      createdAt: -1,
    });
    res.json({ success: true, count: addresses.length, data: addresses });
  } catch (error) {
    next(error);
  }
};

// @desc   Add a new address
// @route  POST /api/addresses
// @access Private
const addAddress = async (req, res, next) => {
  try {
    const { street, city, wilaya, postalCode, label, phone, isDefault } = req.body;

    // If first address, make it default automatically
    const count = await Address.countDocuments({ user: req.user._id });

    const address = await Address.create({
      user: req.user._id,
      street,
      city,
      wilaya,
      postalCode,
      label,
      phone,
      isDefault: count === 0 ? true : Boolean(isDefault),
    });

    res.status(201).json({ success: true, data: address });
  } catch (error) {
    next(error);
  }
};

// @desc   Update address
// @route  PUT /api/addresses/:id
// @access Private
const updateAddress = async (req, res, next) => {
  try {
    let address = await Address.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!address) {
      return res.status(404).json({ success: false, message: 'Address not found' });
    }

    Object.assign(address, req.body);
    await address.save(); // triggers isDefault pre-save hook

    res.json({ success: true, data: address });
  } catch (error) {
    next(error);
  }
};

// @desc   Delete address
// @route  DELETE /api/addresses/:id
// @access Private
const deleteAddress = async (req, res, next) => {
  try {
    const address = await Address.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!address) {
      return res.status(404).json({ success: false, message: 'Address not found' });
    }

    // If deleted address was default, set another one as default
    if (address.isDefault) {
      const next = await Address.findOne({ user: req.user._id });
      if (next) {
        next.isDefault = true;
        await next.save();
      }
    }

    res.json({ success: true, message: 'Address deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc   Set address as default
// @route  PATCH /api/addresses/:id/set-default
// @access Private
const setDefaultAddress = async (req, res, next) => {
  try {
    const address = await Address.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!address) {
      return res.status(404).json({ success: false, message: 'Address not found' });
    }

    address.isDefault = true;
    await address.save(); // pre-save hook unsets others

    res.json({ success: true, data: address });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMyAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
};

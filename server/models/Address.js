const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    label: {
      // e.g. "Home", "Work", "Other"
      type: String,
      trim: true,
      default: 'Home',
    },
    street: {
      type: String,
      required: [true, 'Street address is required'],
      trim: true,
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
    },
    wilaya: {
      type: String,
      required: [true, 'Wilaya is required'],
      trim: true,
    },
    postalCode: {
      type: String,
      trim: true,
    },
    phone: {
      // Delivery phone (may differ from account phone)
      type: String,
      trim: true,
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Ensure only one default address per user
addressSchema.pre('save', async function () {
  if (this.isModified('isDefault') && this.isDefault) {
    await this.constructor.updateMany(
      { user: this.user, _id: { $ne: this._id } },
      { isDefault: false }
    );
  }
});

module.exports = mongoose.model('Address', addressSchema);

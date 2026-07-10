const mongoose = require('mongoose');

const promoItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, 'Quantity must be at least 1'],
    },
  },
  { _id: false }
);

const promoPackSchema = new mongoose.Schema(
  {
    name: {
      fr: {
        type: String,
        required: [true, 'French pack name is required'],
        trim: true,
      },
      en: {
        type: String,
        required: [true, 'English pack name is required'],
        trim: true,
      },
    },
    description: {
      fr: { type: String, default: '' },
      en: { type: String, default: '' },
    },
    products: {
      type: [promoItemSchema],
      validate: {
        validator: (v) => v.length > 0,
        message: 'A promo pack must contain at least one product',
      },
    },
    packPrice: {
      type: Number,
      required: [true, 'Pack price is required'],
      min: [0, 'Pack price cannot be negative'],
    },
    discountPercent: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    image: {
      type: String,
      default: null,
    },
    validFrom: {
      type: Date,
      default: Date.now,
    },
    validTo: {
      type: Date,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Virtual: is the pack currently valid?
promoPackSchema.virtual('isValid').get(function () {
  const now = new Date();
  return (
    this.isActive &&
    now >= this.validFrom &&
    (!this.validTo || now <= this.validTo)
  );
});

promoPackSchema.set('toJSON', { virtuals: true });
promoPackSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('PromoPack', promoPackSchema);

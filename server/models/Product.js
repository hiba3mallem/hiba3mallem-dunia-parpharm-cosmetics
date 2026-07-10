const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      fr: {
        type: String,
        required: [true, 'French name is required'],
        trim: true,
        maxlength: [255, 'Name cannot exceed 255 characters'],
      },
      en: {
        type: String,
        required: [true, 'English name is required'],
        trim: true,
        maxlength: [255, 'Name cannot exceed 255 characters'],
      },
    },
    description: {
      fr: { type: String, default: '' },
      en: { type: String, default: '' },
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
    },
    brand: {
      type: String,
      trim: true,
    },
    sku: {
      type: String,
      unique: true,
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    discountPrice: {
      type: Number,
      min: [0, 'Discount price cannot be negative'],
      default: null,
    },
    stock: {
      type: Number,
      default: 0,
      min: [0, 'Stock quantity cannot be negative'],
    },
    images: [
      {
        url: { type: String, required: true },
        alt: { type: String, default: '' },
      },
    ],
    tags: [{ type: String, trim: true }],
    isActive: {
      type: Boolean,
      default: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    loyaltyPointsEarned: {
      // Extra loyalty points for buying this specific product (on top of order total rate)
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

// Virtual: effective price (discountPrice if set, else price)
productSchema.virtual('effectivePrice').get(function () {
  return this.discountPrice != null ? this.discountPrice : this.price;
});

productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Product', productSchema);
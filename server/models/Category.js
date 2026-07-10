const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
  {
    name: {
      fr: {
        type: String,
        required: [true, 'French category name is required'],
        trim: true,
      },
      en: {
        type: String,
        required: [true, 'English category name is required'],
        trim: true,
      },
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      fr: { type: String, default: '' },
      en: { type: String, default: '' },
    },
    // Self-reference for sub-categories (null = top-level)
    parent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      default: null,
    },
    image: {
      type: String,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// Auto-generate slug from French name if not provided
categorySchema.pre('validate', function () {
  if (!this.slug && this.name?.fr) {
    this.slug = this.name.fr
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '');
  }
});

module.exports = mongoose.model('Category', categorySchema);

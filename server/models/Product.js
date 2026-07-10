const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: {
    fr: {
      type: String,
      required: [true, 'French name is required'],
      trim: true,
      maxlength: [255, 'Name cannot exceed 255 characters']
    },
    en: {
      type: String,
      required: [true, 'English name is required'],
      trim: true,
      maxlength: [255, 'Name cannot exceed 255 characters']
    }
    },
    description: {
    fr: String,
    en: String
  },
   price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
   stock: {
    type: Number,
    default: 0,
    min: [0, 'Stock quantity cannot be negative']
  },
   images: [{
    url: {
      type: String,
      required: true
    },
    }],

    createdAt: {
    type: Date,
    default: Date.now
    },
    updatedAt: {
    type: Date,
    default: Date.now
    }

});
module.exports = mongoose.model('Product', productSchema);
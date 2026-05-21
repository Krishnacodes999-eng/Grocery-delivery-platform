const mongoose = require('mongoose');

const batchSchema = new mongoose.Schema({
  batchNumber: {
    type: String,
    required: [true, 'Batch number is required'],
    trim: true,
  },
  manufacturedDate: {
    type: Date,
    required: [true, 'Manufacture date is required'],
  },
  expiryDate: {
    type: Date,
    required: [true, 'Expiry date is required'],
  },
  quantity: {
    type: Number,
    required: [true, 'Batch quantity is required'],
    min: [0, 'Quantity cannot be negative'],
  },
});

const productSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['Produce', 'Dairy & Eggs', 'Bakery', 'Meat & Seafood', 'Pantry Staples', 'Frozen Foods'],
  },
  unit: {
    type: String,
    required: [true, 'Unit is required'],
    enum: ['kg', 'g', 'L', 'ml', 'pcs', 'pack'],
  },
  basePrice: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0.01, 'Price must be greater than zero'],
  },
  discountPercentage: {
    type: Number,
    default: 0,
    min: 0,
    max: 95,
  },
  image: {
    type: String,
    default: '',
  },
  batches: [batchSchema],
  totalStock: {
    type: Number,
    default: 0,
  },
  isAvailable: {
    type: Boolean,
    default: true,
  },
  ratings: {
    average: { type: Number, default: 0 },
    count: { type: Number, default: 0 },
  },
}, { timestamps: true });

productSchema.pre('save', function (next) {
  this.totalStock = this.batches.reduce((sum, b) => sum + b.quantity, 0);
  this.isAvailable = this.totalStock > 0;
  next();
});

module.exports = mongoose.model('Product', productSchema);

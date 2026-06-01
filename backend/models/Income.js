const mongoose = require('mongoose');

const incomeSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  crop: {
    type: String,
    required: [true, 'Please provide crop name'],
    trim: true
  },
  buyer: {
    type: String,
    required: [true, 'Please provide buyer name'],
    trim: true
  },
  quantity: {
    type: Number,
    required: [true, 'Please provide quantity'],
    min: [0, 'Quantity cannot be negative']
  },
  unit: {
    type: String,
    default: 'kg',
    enum: ['kg', 'quintal', 'ton', 'pieces', 'bundles']
  },
  pricePerUnit: {
    type: Number,
    min: [0, 'Price per unit cannot be negative']
  },
  amount: {
    type: Number,
    required: [true, 'Please provide amount'],
    min: [0, 'Amount cannot be negative']
  },
  date: {
    type: Date,
    required: [true, 'Please provide date'],
    default: Date.now
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [500, 'Notes cannot be more than 500 characters']
  },
  billImage: {
    type: String,
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for faster queries
incomeSchema.index({ user: 1, date: -1 });
incomeSchema.index({ user: 1, crop: 1 });

module.exports = mongoose.model('Income', incomeSchema);

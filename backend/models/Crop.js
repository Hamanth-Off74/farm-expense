const mongoose = require('mongoose');

const cropSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Please provide crop name'],
    trim: true
  },
  variety: {
    type: String,
    trim: true
  },
  plantingDate: {
    type: Date
  },
  harvestDate: {
    type: Date
  },
  area: {
    type: Number,
    min: [0, 'Area cannot be negative']
  },
  areaUnit: {
    type: String,
    default: 'acres',
    enum: ['acres', 'hectares', 'bigha', 'sq.meters']
  },
  status: {
    type: String,
    default: 'active',
    enum: ['planning', 'active', 'harvested', 'sold']
  },
  notes: {
    type: String,
    trim: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for faster queries
cropSchema.index({ user: 1, name: 1 });

module.exports = mongoose.model('Crop', cropSchema);

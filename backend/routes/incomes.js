const express = require('express');
const router = express.Router();
const Income = require('../models/Income');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');
const fs = require('fs');
const path = require('path');

// All routes are protected
router.use(protect);

// @route   GET /api/incomes
// @desc    Get all incomes for logged in user
// @access  Private
router.get('/', async (req, res) => {
  try {
    const { crop, buyer, startDate, endDate, limit = 50, page = 1 } = req.query;

    const query = { user: req.user.id };

    if (crop) query.crop = crop;
    if (buyer) query.buyer = new RegExp(buyer, 'i');
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const incomes = await Income.find(query)
      .sort({ date: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Income.countDocuments(query);

    res.json({
      success: true,
      count: incomes.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      data: incomes
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// @route   GET /api/incomes/:id
// @desc    Get single income
// @access  Private
router.get('/:id', async (req, res) => {
  try {
    const income = await Income.findOne({ _id: req.params.id, user: req.user.id });

    if (!income) {
      return res.status(404).json({ message: 'Income not found' });
    }

    res.json({ success: true, data: income });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// @route   POST /api/incomes
// @desc    Create new income
// @access  Private
router.post('/', upload.single('billImage'), async (req, res) => {
  try {
    const { crop, buyer, quantity, unit, pricePerUnit, amount, date, notes } = req.body;
    let billImage = null;

    if (req.file) {
      billImage = req.file.path.replace(/\\/g, '/');
    }

    const income = await Income.create({
      user: req.user.id,
      crop,
      buyer,
      quantity,
      unit: unit || 'kg',
      pricePerUnit,
      amount,
      date: date || Date.now(),
      notes,
      billImage
    });

    res.status(201).json({ success: true, data: income });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// @route   PUT /api/incomes/:id
// @desc    Update income
// @access  Private
router.put('/:id', upload.single('billImage'), async (req, res) => {
  try {
    const { crop, buyer, quantity, unit, pricePerUnit, amount, date, notes } = req.body;

    let income = await Income.findOne({ _id: req.params.id, user: req.user.id });

    if (!income) {
      if (req.file) fs.unlinkSync(req.file.path);
      return res.status(404).json({ message: 'Income not found' });
    }

    let billImage = income.billImage;
    if (req.file) {
      // Delete old file if exists
      if (income.billImage && fs.existsSync(income.billImage)) {
        try {
          fs.unlinkSync(income.billImage);
        } catch (err) {
          console.error('Failed to delete old image', err);
        }
      }
      billImage = req.file.path.replace(/\\/g, '/');
    }

    income = await Income.findByIdAndUpdate(
      req.params.id,
      { crop, buyer, quantity, unit, pricePerUnit, amount, date, notes, billImage },
      { new: true, runValidators: true }
    );

    res.json({ success: true, data: income });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// @route   DELETE /api/incomes/:id
// @desc    Delete income
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const income = await Income.findOne({ _id: req.params.id, user: req.user.id });

    if (!income) {
      return res.status(404).json({ message: 'Income not found' });
    }

    // Delete associated image file if exists
    if (income.billImage && fs.existsSync(income.billImage)) {
      try {
        fs.unlinkSync(income.billImage);
      } catch (err) {
        console.error('Failed to delete image on income deletion', err);
      }
    }

    await income.deleteOne();

    res.json({ success: true, message: 'Income deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;

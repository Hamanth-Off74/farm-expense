const express = require('express');
const router = express.Router();
const Expense = require('../models/Expense');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');
const fs = require('fs');
const path = require('path');

// All routes are protected
router.use(protect);

// @route   GET /api/expenses
// @desc    Get all expenses for logged in user
// @access  Private
router.get('/', async (req, res) => {
  try {
    const { crop, type, startDate, endDate, limit = 50, page = 1 } = req.query;

    const query = { user: req.user.id };

    if (crop) query.crop = crop;
    if (type) query.type = type;
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const expenses = await Expense.find(query)
      .sort({ date: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Expense.countDocuments(query);

    res.json({
      success: true,
      count: expenses.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      data: expenses
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// @route   GET /api/expenses/:id
// @desc    Get single expense
// @access  Private
router.get('/:id', async (req, res) => {
  try {
    const expense = await Expense.findOne({ _id: req.params.id, user: req.user.id });

    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    res.json({ success: true, data: expense });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// @route   POST /api/expenses
// @desc    Create new expense
// @access  Private
router.post('/', upload.single('billImage'), async (req, res) => {
  try {
    const { type, amount, date, crop, notes } = req.body;
    let billImage = null;

    if (req.file) {
      billImage = req.file.path.replace(/\\/g, '/'); // Use forward slashes
    }

    const expense = await Expense.create({
      user: req.user.id,
      type,
      amount,
      date: date || Date.now(),
      crop,
      notes,
      billImage
    });

    res.status(201).json({ success: true, data: expense });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// @route   PUT /api/expenses/:id
// @desc    Update expense
// @access  Private
router.put('/:id', upload.single('billImage'), async (req, res) => {
  try {
    const { type, amount, date, crop, notes } = req.body;

    let expense = await Expense.findOne({ _id: req.params.id, user: req.user.id });

    if (!expense) {
      if (req.file) fs.unlinkSync(req.file.path);
      return res.status(404).json({ message: 'Expense not found' });
    }

    let billImage = expense.billImage;
    if (req.file) {
      // Delete old file if exists
      if (expense.billImage && fs.existsSync(expense.billImage)) {
        try {
          fs.unlinkSync(expense.billImage);
        } catch (err) {
          console.error('Failed to delete old image', err);
        }
      }
      billImage = req.file.path.replace(/\\/g, '/');
    }

    expense = await Expense.findByIdAndUpdate(
      req.params.id,
      { type, amount, date, crop, notes, billImage },
      { new: true, runValidators: true }
    );

    res.json({ success: true, data: expense });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// @route   DELETE /api/expenses/:id
// @desc    Delete expense
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const expense = await Expense.findOne({ _id: req.params.id, user: req.user.id });

    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    // Delete associated image file if exists
    if (expense.billImage && fs.existsSync(expense.billImage)) {
      try {
        fs.unlinkSync(expense.billImage);
      } catch (err) {
        console.error('Failed to delete image on expense deletion', err);
      }
    }

    await expense.deleteOne();

    res.json({ success: true, message: 'Expense deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// @route   GET /api/expenses/stats/summary
// @desc    Get expense statistics
// @access  Private
router.get('/stats/summary', async (req, res) => {
  try {
    const stats = await Expense.aggregate([
      { $match: { user: req.user._id } },
      {
        $group: {
          _id: '$type',
          totalAmount: { $sum: '$amount' },
          count: { $sum: 1 },
          avgAmount: { $avg: '$amount' }
        }
      },
      { $sort: { totalAmount: -1 } }
    ]);

    const totalExpenses = stats.reduce((acc, curr) => acc + curr.totalAmount, 0);

    res.json({
      success: true,
      totalExpenses,
      byType: stats
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;

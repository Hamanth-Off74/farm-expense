const express = require('express');
const router = express.Router();
const Crop = require('../models/Crop');
const Expense = require('../models/Expense');
const Income = require('../models/Income');
const { protect } = require('../middleware/auth');

// All routes are protected
router.use(protect);

// @route   GET /api/crops
// @desc    Get all crops with their financial summary
// @access  Private
router.get('/', async (req, res) => {
  try {
    // Get all unique crop names from expenses and incomes
    const expenseCrops = await Expense.distinct('crop', { user: req.user.id });
    const incomeCrops = await Income.distinct('crop', { user: req.user.id });
    
    const allCropNames = [...new Set([...expenseCrops, ...incomeCrops])];

    // Calculate totals for each crop
    const cropsWithSummary = await Promise.all(
      allCropNames.map(async (cropName) => {
        const [expenseTotal, incomeTotal] = await Promise.all([
          Expense.aggregate([
            { $match: { user: req.user._id, crop: cropName } },
            { $group: { _id: null, total: { $sum: '$amount' } } }
          ]),
          Income.aggregate([
            { $match: { user: req.user._id, crop: cropName } },
            { $group: { _id: null, total: { $sum: '$amount' } } }
          ])
        ]);

        const totalExpenses = expenseTotal[0]?.total || 0;
        const totalIncome = incomeTotal[0]?.total || 0;

        return {
          name: cropName,
          totalIncome,
          totalExpenses,
          profitLoss: totalIncome - totalExpenses
        };
      })
    );

    // Sort by profit/loss descending
    cropsWithSummary.sort((a, b) => b.profitLoss - a.profitLoss);

    res.json({
      success: true,
      count: cropsWithSummary.length,
      data: cropsWithSummary
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// @route   GET /api/crops/:name
// @desc    Get detailed info for a specific crop
// @access  Private
router.get('/:name', async (req, res) => {
  try {
    const cropName = req.params.name;

    const [expenses, incomes, expenseByType] = await Promise.all([
      Expense.find({ user: req.user.id, crop: cropName }).sort({ date: -1 }),
      Income.find({ user: req.user.id, crop: cropName }).sort({ date: -1 }),
      Expense.aggregate([
        { $match: { user: req.user._id, crop: cropName } },
        { $group: { _id: '$type', total: { $sum: '$amount' } } },
        { $sort: { total: -1 } }
      ])
    ]);

    const totalExpenses = expenses.reduce((acc, exp) => acc + exp.amount, 0);
    const totalIncome = incomes.reduce((acc, inc) => acc + inc.amount, 0);

    res.json({
      success: true,
      data: {
        name: cropName,
        totalIncome,
        totalExpenses,
        profitLoss: totalIncome - totalExpenses,
        expenseByType,
        recentExpenses: expenses.slice(0, 10),
        recentIncomes: incomes.slice(0, 10)
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// @route   POST /api/crops
// @desc    Create a new crop
// @access  Private
router.post('/', async (req, res) => {
  try {
    const { name, variety, plantingDate, harvestDate, area, areaUnit, status, notes } = req.body;

    const crop = await Crop.create({
      user: req.user.id,
      name,
      variety,
      plantingDate,
      harvestDate,
      area,
      areaUnit,
      status,
      notes
    });

    res.status(201).json({
      success: true,
      data: crop
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// @route   PUT /api/crops/:id
// @desc    Update a crop
// @access  Private
router.put('/:id', async (req, res) => {
  try {
    let crop = await Crop.findById(req.params.id);

    if (!crop) {
      return res.status(404).json({ message: 'Crop not found' });
    }

    // Make sure user owns crop
    if (crop.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    crop = await Crop.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.json({
      success: true,
      data: crop
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// @route   DELETE /api/crops/:id
// @desc    Delete a crop
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const crop = await Crop.findById(req.params.id);

    if (!crop) {
      return res.status(404).json({ message: 'Crop not found' });
    }

    // Make sure user owns crop
    if (crop.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await crop.deleteOne();

    res.json({
      success: true,
      data: {}
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// @route   GET /api/crops/details/all
// @desc    Get all crop details (from Crop collection)
// @access  Private
router.get('/details/all', async (req, res) => {
  try {
    const crops = await Crop.find({ user: req.user.id }).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: crops.length,
      data: crops
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;

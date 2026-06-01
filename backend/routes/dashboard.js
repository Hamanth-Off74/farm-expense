const express = require('express');
const router = express.Router();
const Expense = require('../models/Expense');
const Income = require('../models/Income');
const { protect } = require('../middleware/auth');

// All routes are protected
router.use(protect);

// @route   GET /api/dashboard/summary
// @desc    Get dashboard summary
// @access  Private
router.get('/summary', async (req, res) => {
  try {
    const [expenseTotal, incomeTotal, recentExpenses, recentIncomes] = await Promise.all([
      Expense.aggregate([
        { $match: { user: req.user._id } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Income.aggregate([
        { $match: { user: req.user._id } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Expense.find({ user: req.user.id }).sort({ date: -1 }).limit(5),
      Income.find({ user: req.user.id }).sort({ date: -1 }).limit(5)
    ]);

    const totalExpenses = expenseTotal[0]?.total || 0;
    const totalIncome = incomeTotal[0]?.total || 0;

    // Get this month's data
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const [monthExpense, monthIncome] = await Promise.all([
      Expense.aggregate([
        { $match: { user: req.user._id, date: { $gte: startOfMonth } } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Income.aggregate([
        { $match: { user: req.user._id, date: { $gte: startOfMonth } } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ])
    ]);

    const thisMonthExpenses = monthExpense[0]?.total || 0;
    const thisMonthIncome = monthIncome[0]?.total || 0;

    res.json({
      success: true,
      data: {
        totalIncome,
        totalExpenses,
        profitLoss: totalIncome - totalExpenses,
        thisMonthIncome,
        thisMonthExpenses,
        thisMonthProfitLoss: thisMonthIncome - thisMonthExpenses,
        recentExpenses,
        recentIncomes
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Alias route for backward compatibility
router.get('/', async (req, res) => {
  res.redirect('/api/dashboard/summary');
});

module.exports = router;

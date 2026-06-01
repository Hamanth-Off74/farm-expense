const express = require('express');
const router = express.Router();
const Expense = require('../models/Expense');
const Income = require('../models/Income');
const { protect } = require('../middleware/auth');

// All routes are protected
router.use(protect);

// @route   GET /api/reports
// @desc    Get financial reports by period
// @access  Private
router.get('/', async (req, res) => {
  try {
    const { period = 'monthly', year } = req.query;
    const currentYear = year ? parseInt(year) : new Date().getFullYear();

    let groupBy;
    let dateFormat;

    if (period === 'weekly') {
      groupBy = { week: { $week: '$date' }, year: { $year: '$date' } };
      dateFormat = 'week';
    } else if (period === 'yearly') {
      groupBy = { year: { $year: '$date' } };
      dateFormat = 'year';
    } else {
      // Default to monthly
      groupBy = { month: { $month: '$date' }, year: { $year: '$date' } };
      dateFormat = 'month';
    }

    const [expenseReport, incomeReport] = await Promise.all([
      Expense.aggregate([
        { 
          $match: { 
            user: req.user._id,
            date: {
              $gte: new Date(`${currentYear}-01-01`),
              $lte: new Date(`${currentYear}-12-31`)
            }
          } 
        },
        { $group: { _id: groupBy, totalExpenses: { $sum: '$amount' } } },
        { $sort: { '_id.year': 1, '_id.month': 1, '_id.week': 1 } }
      ]),
      Income.aggregate([
        { 
          $match: { 
            user: req.user._id,
            date: {
              $gte: new Date(`${currentYear}-01-01`),
              $lte: new Date(`${currentYear}-12-31`)
            }
          } 
        },
        { $group: { _id: groupBy, totalIncome: { $sum: '$amount' } } },
        { $sort: { '_id.year': 1, '_id.month': 1, '_id.week': 1 } }
      ])
    ]);

    // Merge expense and income reports
    const reportMap = new Map();

    expenseReport.forEach(item => {
      const key = JSON.stringify(item._id);
      reportMap.set(key, {
        ...item._id,
        totalExpenses: item.totalExpenses,
        totalIncome: 0
      });
    });

    incomeReport.forEach(item => {
      const key = JSON.stringify(item._id);
      if (reportMap.has(key)) {
        reportMap.get(key).totalIncome = item.totalIncome;
      } else {
        reportMap.set(key, {
          ...item._id,
          totalExpenses: 0,
          totalIncome: item.totalIncome
        });
      }
    });

    const monthNames = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    const reports = Array.from(reportMap.values()).map(item => {
      let periodLabel;
      if (period === 'weekly') {
        periodLabel = `${item.year}-W${item.week}`;
      } else if (period === 'yearly') {
        periodLabel = `${item.year}`;
      } else {
        periodLabel = `${monthNames[item.month]} ${item.year}`;
      }

      return {
        period: periodLabel,
        totalIncome: item.totalIncome,
        totalExpenses: item.totalExpenses,
        profitLoss: item.totalIncome - item.totalExpenses
      };
    });

    // Sort by period
    reports.sort((a, b) => a.period.localeCompare(b.period));

    res.json({
      success: true,
      period,
      year: currentYear,
      data: reports
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;

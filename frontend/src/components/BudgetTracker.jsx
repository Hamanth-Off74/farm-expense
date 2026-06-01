import { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import { Target, TrendingUp } from 'lucide-react';
import api from '../api';

export default function BudgetTracker() {
  const { darkMode } = useTheme();
  const [budget, setBudget] = useState({ target: 50000, spent: 0 });

  useEffect(() => {
    const fetchExpenses = async () => {
      try {
        const res = await api.get('/expenses');
        const expenses = res.data.data || [];
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        
        const monthlySpent = expenses
          .filter(exp => {
            const expDate = new Date(exp.date);
            return expDate.getMonth() === currentMonth && expDate.getFullYear() === currentYear;
          })
          .reduce((sum, exp) => sum + exp.amount, 0);
        
        setBudget(prev => ({ ...prev, spent: monthlySpent }));
      } catch (err) {
        console.error('Error fetching expenses for budget:', err);
      }
    };
    fetchExpenses();
  }, []);

  const percentage = Math.min((budget.spent / budget.target) * 100, 100);
  const isOverBudget = budget.spent > budget.target;

  return (
    <div className={`p-6 rounded-3xl shadow-lg border ${
      darkMode ? 'bg-darkCard border-darkBorder' : 'bg-white border-gray-100'
    }`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className={`text-lg font-bold ${darkMode ? 'text-white' : ''}`}>Monthly Budget</h3>
        <Target className="text-prime" size={20} />
      </div>
      
      <div className="mb-4">
        <div className="flex justify-between text-sm mb-2">
          <span className={darkMode ? 'text-gray-400' : 'text-gray-500'}>Spent</span>
          <span className={`font-bold ${isOverBudget ? 'text-red-500' : 'text-prime'}`}>
            ₹{budget.spent.toLocaleString()}
          </span>
        </div>
        <div className={`h-3 rounded-full overflow-hidden ${darkMode ? 'bg-darkBorder' : 'bg-gray-100'}`}>
          <div 
            className={`h-full rounded-full transition-all duration-500 ${
              isOverBudget ? 'bg-red-500' : 'bg-gradient-to-r from-prime to-sec'
            }`}
            style={{ width: `${percentage}%` }}
          />
        </div>
        <div className="flex justify-between text-xs mt-2">
          <span className={darkMode ? 'text-gray-500' : 'text-gray-400'}>0</span>
          <span className={darkMode ? 'text-gray-500' : 'text-gray-400'}>
            Target: ₹{budget.target.toLocaleString()}
          </span>
        </div>
      </div>

      <div className={`p-3 rounded-xl ${darkMode ? 'bg-darkBg' : 'bg-gray-50'}`}>
        <div className="flex items-center gap-2">
          <TrendingUp size={16} className={isOverBudget ? 'text-red-500' : 'text-prime'} />
          <span className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
            {isOverBudget 
              ? `Over budget by ₹${(budget.spent - budget.target).toLocaleString()}`
              : `₹${(budget.target - budget.spent).toLocaleString()} remaining`
            }
          </span>
        </div>
      </div>
    </div>
  );
}

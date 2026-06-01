import { useEffect, useState } from 'react';
import api from '../api';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { ArrowUpCircle, ArrowDownCircle, Banknote, Calendar, Sun, Cloud, CloudRain, CheckCircle, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import BudgetTracker from '../components/BudgetTracker';

export default function Dashboard() {
    const { darkMode } = useTheme();
    const [data, setData] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [summaryRes, tasksRes] = await Promise.all([
                    api.get('/dashboard/summary'),
                    api.get('/tasks')
                ]);
                setData(summaryRes.data.data);
                setTasks(tasksRes.data.data?.slice(0, 3) || []); // Only show top 3 tasks
            } catch (err) {
                console.error('Error fetching dashboard data:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) {
        return (
            <div className="flex h-full items-center justify-center">
                <div className="w-12 h-12 border-4 border-prime border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    const pieData = [
        { name: 'Income', value: data?.totalIncome || 0, color: '#10B981' },
        { name: 'Expenses', value: data?.totalExpenses || 0, color: '#EF4444' },
    ];

    const monthData = [
        {
            name: 'This Month',
            Income: data?.thisMonthIncome || 0,
            Expenses: data?.thisMonthExpenses || 0,
        },
    ];

    return (
        <div className="space-y-8 pb-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-prime to-sec bg-clip-text text-transparent">
                        Farm Overview
                    </h1>
                    <p className={darkMode ? 'text-gray-400' : 'text-gray-500'}>Welcome to your AgriTrack dashboard</p>
                </div>

                {/* Weather Widget simulation */}
                <div className={`${darkMode ? 'bg-darkCard border-darkBorder' : 'bg-white border-gray-100'} px-6 py-4 rounded-3xl shadow-sm border flex items-center gap-4`}>
                    <div className="bg-amber-100 p-3 rounded-2xl text-amber-600">
                        <Sun size={28} />
                    </div>
                    <div>
                        <p className={`text-xl font-black ${darkMode ? 'text-white' : 'text-gray-800'}`}>32°C</p>
                        <p className={`text-xs font-bold uppercase tracking-widest ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Sunny • Nashik</p>
                    </div>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <SummaryCard
                    title="Total Income"
                    amount={data?.totalIncome}
                    icon={ArrowUpCircle}
                    color="text-emerald-500"
                    bg="bg-emerald-50"
                    darkMode={darkMode}
                />
                <SummaryCard
                    title="Total Expenses"
                    amount={data?.totalExpenses}
                    icon={ArrowDownCircle}
                    color="text-red-500"
                    bg="bg-red-50"
                    darkMode={darkMode}
                />
                <SummaryCard
                    title="Net Profit"
                    amount={data?.profitLoss}
                    icon={Banknote}
                    color={data?.profitLoss >= 0 ? "text-prime" : "text-red-500"}
                    bg={data?.profitLoss >= 0 ? "bg-emerald-50" : "bg-red-50"}
                    darkMode={darkMode}
                />
                <SummaryCard
                    title="This Month Profit"
                    amount={data?.thisMonthProfitLoss}
                    icon={Calendar}
                    color="text-blue-500"
                    bg="bg-blue-50"
                    darkMode={darkMode}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Charts */}
                <div className="lg:col-span-2 space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className={`${darkMode ? 'bg-darkCard border-darkBorder' : 'bg-white border-gray-100'} p-6 rounded-2xl shadow-lg border`}>
                            <h3 className={`text-lg font-semibold mb-6 ${darkMode ? 'text-white' : ''}`}>Financial Overview</h3>
                            <div className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={pieData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={80}
                                            paddingAngle={5}
                                            dataKey="value"
                                        >
                                            {pieData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                        <Legend />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        <div className={`${darkMode ? 'bg-darkCard border-darkBorder' : 'bg-white border-gray-100'} p-6 rounded-2xl shadow-lg border`}>
                            <h3 className={`text-lg font-semibold mb-6 ${darkMode ? 'text-white' : ''}`}>Monthly Performance</h3>
                            <div className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={monthData}>
                                        <XAxis dataKey="name" stroke={darkMode ? '#9ca3af' : '#374151'} />
                                        <YAxis stroke={darkMode ? '#9ca3af' : '#374151'} />
                                        <Tooltip />
                                        <Legend />
                                        <Bar dataKey="Income" fill="#10B981" radius={[4, 4, 0, 0]} />
                                        <Bar dataKey="Expenses" fill="#EF4444" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>

                    {/* Recent Transactions */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <TransactionList title="Recent Expenses" items={data?.recentExpenses} type="expense" darkMode={darkMode} />
                        <TransactionList title="Recent Incomes" items={data?.recentIncomes} type="income" darkMode={darkMode} />
                    </div>
                </div>

                {/* Tasks Sidebar Quick Access */}
                <div className="space-y-6">
                    {/* Budget Tracker */}
                    <BudgetTracker />
                    
                    <div className={`${darkMode ? 'bg-darkCard border-darkBorder' : 'bg-white border-gray-100'} p-6 rounded-3xl shadow-lg border h-full`}>
                        <div className="flex items-center justify-between mb-6">
                            <h3 className={`text-lg font-bold ${darkMode ? 'text-white' : ''}`}>Upcoming Tasks</h3>
                            <Clock className="text-prime" size={20} />
                        </div>
                        <div className="space-y-4">
                            {tasks.length > 0 ? (
                                tasks.map(task => (
                                    <div key={task._id} className={`p-4 rounded-2xl border ${darkMode ? 'border-darkBorder bg-darkBg/50' : 'border-gray-50 bg-gray-50/50'}`}>
                                        <div className="flex items-start gap-3">
                                            <div className={`mt-1 h-2 w-2 rounded-full shrink-0 ${task.priority === 'high' ? 'bg-red-500' : 'bg-amber-500'}`} />
                                            <div>
                                                <p className={`font-bold text-sm leading-tight ${darkMode ? 'text-white' : 'text-gray-800'}`}>{task.title}</p>
                                                <p className={`text-[10px] mt-1 font-bold underline ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>DUE: {new Date(task.dueDate).toLocaleDateString()}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-10">
                                    <CheckCircle size={40} className={`mx-auto mb-2 ${darkMode ? 'text-darkBorder' : 'text-gray-100'}`} />
                                    <p className={`text-sm font-medium ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>All caught up!</p>
                                </div>
                            )}
                            <button
                                onClick={() => window.location.href = '/tasks'}
                                className="w-full py-3 text-sm font-bold text-prime hover:underline"
                            >
                                View All Tasks
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function SummaryCard({ title, amount, icon: Icon, color, bg, darkMode }) {
    return (
        <motion.div
            whileHover={{ y: -5 }}
            className={`p-6 rounded-2xl shadow-sm border hover:shadow-md transition-all ${
                darkMode ? 'bg-darkCard border-darkBorder' : 'bg-white border-gray-100'
            }`}
        >
            <div className="flex items-center justify-between">
                <div>
                    <p className={`text-sm font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{title}</p>
                    <p className={`text-2xl font-bold mt-1 ${darkMode ? 'text-white' : ''}`}>₹{amount?.toLocaleString() || 0}</p>
                </div>
                <div className={`p-3 rounded-full ${bg}`}>
                    <Icon className={`w-6 h-6 ${color}`} />
                </div>
            </div>
        </motion.div>
    );
}

function TransactionList({ title, items, type, darkMode }) {
    return (
        <div className={`${darkMode ? 'bg-darkCard border-darkBorder' : 'bg-white border-gray-100'} p-6 rounded-2xl shadow-lg border`}>
            <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : ''}`}>{title}</h3>
            <div className="space-y-4">
                {items?.length > 0 ? (
                    items.map((item) => (
                        <div key={item._id} className={`flex items-center justify-between p-3 rounded-xl ${darkMode ? 'bg-darkBg' : 'bg-gray-50'}`}>
                            <div>
                                <p className={`font-medium truncate max-w-[120px] ${darkMode ? 'text-white' : 'text-gray-900'}`}>{item.description || item.source}</p>
                                <p className={`text-[10px] font-bold ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>{new Date(item.date).toLocaleDateString()}</p>
                            </div>
                            <span className={`font-semibold text-sm ${type === 'expense' ? 'text-red-500' : 'text-emerald-500'}`}>
                                {type === 'expense' ? '-' : '+'}₹{item.amount}
                            </span>
                        </div>
                    ))
                ) : (
                    <p className={`text-center py-4 text-sm font-medium ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>No recent activity</p>
                )}
            </div>
        </div>
    );
}

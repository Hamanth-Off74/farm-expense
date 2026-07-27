import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import {
    ArrowUpRight, ArrowDownRight, Banknote, Calendar,
    CheckCircle, Clock, AlertCircle, ArrowRight, Sprout
} from 'lucide-react';
import BudgetTracker from '../components/BudgetTracker';

export default function Dashboard() {
    const navigate = useNavigate();
    const [data, setData] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [allTasks, setAllTasks] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [summaryRes, tasksRes] = await Promise.all([
                    api.get('/dashboard/summary'),
                    api.get('/tasks'),
                ]);
                setData(summaryRes.data.data);
                const taskList = tasksRes.data.data || [];
                setAllTasks(taskList);
                setTasks(taskList.filter(t => t.status === 'pending').slice(0, 4));
            } catch (err) {
                console.error('Dashboard error:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const getTaskAlerts = () => {
        const today = new Date(); today.setHours(0, 0, 0, 0);
        const overdue = [], dueToday = [];
        allTasks.forEach(task => {
            if (task.status === 'pending') {
                const d = new Date(task.dueDate); d.setHours(0, 0, 0, 0);
                if (d < today) overdue.push(task);
                else if (d.getTime() === today.getTime()) dueToday.push(task);
            }
        });
        return { overdue, dueToday };
    };

    const alerts = getTaskAlerts();

    if (loading) {
        return (
            <div className="flex h-[50vh] items-center justify-center">
                <div className="flex flex-col items-center gap-2">
                    <div className="w-10 h-10 border-2 border-emerald-200 border-t-emerald-600 rounded-full animate-spin" />
                    <p className="text-gray-500 font-medium text-xs">Loading farm dashboard...</p>
                </div>
            </div>
        );
    }

    const pieData = [
        { name: 'Income', value: data?.totalIncome || 0, color: '#10b981' },
        { name: 'Expenses', value: data?.totalExpenses || 0, color: '#ef4444' },
    ];

    const monthData = [{
        name: 'This Month',
        Income: data?.thisMonthIncome || 0,
        Expenses: data?.thisMonthExpenses || 0,
    }];

    const profitPositive = (data?.profitLoss || 0) >= 0;

    const summaryCards = [
        {
            title: 'Total Income',
            amount: data?.totalIncome,
            trend: '+12% vs last month',
            trendUp: true,
            icon: ArrowUpRight,
            iconColor: 'text-emerald-600 bg-emerald-50 border-emerald-100',
        },
        {
            title: 'Total Expenses',
            amount: data?.totalExpenses,
            trend: '+3% vs last month',
            trendUp: false,
            icon: ArrowDownRight,
            iconColor: 'text-red-600 bg-red-50 border-red-100',
        },
        {
            title: 'Net Profit',
            amount: data?.profitLoss,
            trend: profitPositive ? 'Healthy margin' : 'Review spending',
            trendUp: profitPositive,
            icon: Banknote,
            iconColor: profitPositive ? 'text-blue-600 bg-blue-50 border-blue-100' : 'text-red-600 bg-red-50 border-red-100',
        },
        {
            title: 'This Month Profit',
            amount: data?.thisMonthProfitLoss,
            trend: 'Current period',
            trendUp: (data?.thisMonthProfitLoss || 0) >= 0,
            icon: Calendar,
            iconColor: 'text-gray-600 bg-gray-50 border-gray-100',
        },
    ];

    return (
        <div className="space-y-6 max-w-6xl mx-auto">
            {/* Header Area */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-gray-100">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
                    <p className="text-sm text-gray-500 mt-1">
                        Here is a clean summary of your farm's performance and upcoming tasks.
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => navigate('/reports')}
                        className="btn-secondary"
                    >
                        View Financial Reports
                    </button>
                    <button
                        onClick={() => navigate('/crops')}
                        className="btn-primary"
                    >
                        <Sprout size={16} />
                        Add New Crop
                    </button>
                </div>
            </div>

            {/* Alerts */}
            {(alerts.overdue.length > 0 || alerts.dueToday.length > 0) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {alerts.overdue.length > 0 && (
                        <div className="flex items-start gap-3 p-3.5 bg-red-50 border border-red-100 rounded-xl">
                            <AlertCircle size={18} className="text-red-600 shrink-0 mt-0.5" />
                            <div className="flex-1 min-w-0">
                                <p className="font-semibold text-red-900 text-xs uppercase tracking-wider">Overdue Tasks</p>
                                <p className="text-red-700 text-sm font-medium mt-1 truncate">
                                    {alerts.overdue.map(t => t.title).join(', ')}
                                </p>
                            </div>
                            <button onClick={() => navigate('/tasks')} className="text-xs font-semibold text-red-600 hover:underline shrink-0">
                                View
                            </button>
                        </div>
                    )}
                    {alerts.dueToday.length > 0 && (
                        <div className="flex items-start gap-3 p-3.5 bg-amber-50 border border-amber-100 rounded-xl">
                            <Calendar size={18} className="text-amber-600 shrink-0 mt-0.5" />
                            <div className="flex-1 min-w-0">
                                <p className="font-semibold text-amber-900 text-xs uppercase tracking-wider">Due Today</p>
                                <p className="text-amber-700 text-sm font-medium mt-1 truncate">
                                    {alerts.dueToday.map(t => t.title).join(', ')}
                                </p>
                            </div>
                            <button onClick={() => navigate('/tasks')} className="text-xs font-semibold text-amber-600 hover:underline shrink-0">
                                View
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {summaryCards.map((card) => {
                    const Icon = card.icon;
                    return (
                        <div
                            key={card.title}
                            className="card p-5 bg-white flex flex-col justify-between hover:shadow-md transition-shadow"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{card.title}</span>
                                <div className={`w-8 h-8 rounded-lg border flex items-center justify-center ${card.iconColor}`}>
                                    <Icon size={16} />
                                </div>
                            </div>
                            <div className="mt-4">
                                <span className="text-2xl font-bold text-gray-900">
                                    ₹{Math.abs(card.amount || 0).toLocaleString()}
                                </span>
                                <div className="flex items-center gap-1 mt-1">
                                    <span className={`text-xs font-medium ${card.trendUp ? 'text-emerald-600' : 'text-red-500'}`}>
                                        {card.trend}
                                    </span>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Charts and Lists Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Content Areas */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Charts Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Financial Donut */}
                        <div className="card p-5 bg-white">
                            <div className="pb-3 border-b border-gray-50 mb-4">
                                <h3 className="text-sm font-bold text-gray-800">Financial Ratio</h3>
                            </div>
                            <div className="h-52">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={75} paddingAngle={4} dataKey="value">
                                            {pieData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                                            ))}
                                        </Pie>
                                        <Tooltip formatter={(v) => `₹${v.toLocaleString()}`} />
                                        <Legend iconType="circle" iconSize={8} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Month Bar */}
                        <div className="card p-5 bg-white">
                            <div className="pb-3 border-b border-gray-50 mb-4">
                                <h3 className="text-sm font-bold text-gray-800">Monthly Flow</h3>
                            </div>
                            <div className="h-52">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={monthData} barGap={6}>
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 10 }} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 10 }} />
                                        <Tooltip formatter={(v) => `₹${v.toLocaleString()}`} />
                                        <Legend iconType="circle" iconSize={8} />
                                        <Bar dataKey="Income" fill="#10b981" radius={[4, 4, 0, 0]} />
                                        <Bar dataKey="Expenses" fill="#ef4444" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>

                    {/* Lists Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <TransactionList title="Recent Expenses" items={data?.recentExpenses} type="expense" />
                        <TransactionList title="Recent Incomes" items={data?.recentIncomes} type="income" />
                    </div>
                </div>

                {/* Sidebar Column */}
                <div className="space-y-6">
                    <BudgetTracker />

                    {/* Upcoming Tasks */}
                    <div className="card p-5 bg-white">
                        <div className="flex items-center justify-between pb-3 border-b border-gray-50 mb-4">
                            <h3 className="text-sm font-bold text-gray-800">Pending Tasks</h3>
                            <Clock size={16} className="text-gray-400" />
                        </div>
                        <div className="space-y-2.5">
                            {tasks.length > 0 ? (
                                tasks.map(task => (
                                    <div key={task._id} className="flex items-start justify-between gap-3 p-3 rounded-lg bg-gray-50 border border-gray-100">
                                        <div className="min-w-0">
                                            <p className="font-semibold text-xs text-gray-800 truncate">{task.title}</p>
                                            <p className="text-[10px] text-gray-400 font-semibold mt-0.5">
                                                DUE: {new Date(task.dueDate).toLocaleDateString()}
                                            </p>
                                        </div>
                                        <span className={`badge ${
                                            task.priority === 'high' ? 'badge-red' : task.priority === 'medium' ? 'badge-yellow' : 'badge-blue'
                                        } text-[10px] uppercase shrink-0`}>
                                            {task.priority}
                                        </span>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-6">
                                    <CheckCircle size={28} className="mx-auto text-emerald-300 mb-2" />
                                    <p className="text-xs text-gray-400 font-semibold">All tasks completed</p>
                                </div>
                            )}
                        </div>
                        <button
                            onClick={() => navigate('/tasks')}
                            className="w-full mt-3 text-xs font-bold text-emerald-600 hover:text-emerald-700 text-center py-2 hover:bg-emerald-50 rounded-lg transition-colors flex items-center justify-center gap-1"
                        >
                            Manage Tasks <ArrowRight size={12} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

function TransactionList({ title, items, type }) {
    const isExpense = type === 'expense';
    return (
        <div className="card p-5 bg-white">
            <div className="flex items-center justify-between pb-3 border-b border-gray-50 mb-4">
                <h3 className="text-sm font-bold text-gray-800">{title}</h3>
                <span className={`text-2xs font-semibold px-2 py-0.5 rounded bg-gray-100 text-gray-500 uppercase tracking-wide`}>
                    {items?.length || 0} entries
                </span>
            </div>
            <div className="space-y-2">
                {items?.length > 0 ? (
                    items.map(item => (
                        <div key={item._id} className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 transition-colors">
                            <div className="min-w-0">
                                <p className="font-semibold text-xs text-gray-800 truncate">
                                    {isExpense ? `${item.type}` : `${item.crop}`}
                                </p>
                                <p className="text-[10px] text-gray-400 font-medium">{new Date(item.date).toLocaleDateString()}</p>
                            </div>
                            <span className={`font-bold text-xs ${isExpense ? 'text-red-500' : 'text-emerald-600'}`}>
                                {isExpense ? '−' : '+'}₹{item.amount?.toLocaleString()}
                            </span>
                        </div>
                    ))
                ) : (
                    <p className="text-center py-4 text-xs text-gray-400">No activity</p>
                )}
            </div>
        </div>
    );
}

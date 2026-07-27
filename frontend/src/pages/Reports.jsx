import { useState, useEffect } from 'react';
import api from '../api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Download, Calendar } from 'lucide-react';

export default function Reports() {
    const [reportData, setReportData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [period, setPeriod] = useState('monthly');
    const [year, setYear] = useState(new Date().getFullYear());

    useEffect(() => {
        fetchReport();
    }, [period, year]);

    const fetchReport = async () => {
        setLoading(true);
        try {
            const res = await api.get(`/reports?period=${period}&year=${year}`);
            if (res.data.success) {
                setReportData(res.data.data);
            }
        } catch (err) {
            console.error('Error fetching report:', err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Clean Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-gray-100">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Financial Reports</h1>
                    <p className="text-sm text-gray-500 mt-1">Analyze and review your farm's financial flow and profits.</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex bg-white rounded-lg shadow-sm border border-gray-200 p-0.5">
                        {['weekly', 'monthly', 'yearly'].map((p) => (
                            <button
                                key={p}
                                onClick={() => setPeriod(p)}
                                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${period === p
                                        ? 'bg-emerald-50 text-emerald-700'
                                        : 'text-gray-500 hover:text-gray-800'
                                    }`}
                            >
                                {p.charAt(0).toUpperCase() + p.slice(1)}
                            </button>
                        ))}
                    </div>

                    <select
                        value={year}
                        onChange={(e) => setYear(e.target.value)}
                        className="bg-white border border-gray-200 rounded-lg px-3 py-1.5 text-xs font-semibold outline-none focus:ring-2 focus:ring-emerald-500/20 shadow-sm"
                    >
                        {[2023, 2024, 2025, 2026].map(y => (
                            <option key={y} value={y}>{y}</option>
                        ))}
                    </select>
                </div>
            </div>

            {loading ? (
                <div className="flex h-64 items-center justify-center">
                    <div className="w-8 h-8 border-2 border-emerald-200 border-t-emerald-600 rounded-full animate-spin" />
                </div>
            ) : reportData.length === 0 ? (
                <div className="bg-white p-12 rounded-xl border border-gray-100 text-center">
                    <Calendar className="mx-auto h-10 w-10 text-gray-300 mb-3" />
                    <p className="text-sm text-gray-400 font-semibold">No data available for the selected period.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-6">
                    {/* Charts Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Income vs Expenses Bar Chart */}
                        <div className="card p-5 bg-white">
                            <h3 className="text-sm font-bold text-gray-800 mb-4">Comparison</h3>
                            <div className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={reportData}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f5f5f5" />
                                        <XAxis dataKey="period" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                                        <Tooltip formatter={(v) => `₹${v.toLocaleString()}`} />
                                        <Legend iconType="circle" iconSize={8} />
                                        <Bar dataKey="totalIncome" name="Income" fill="#10b981" radius={[4, 4, 0, 0]} />
                                        <Bar dataKey="totalExpenses" name="Expenses" fill="#ef4444" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Profit Trend Line Chart */}
                        <div className="card p-5 bg-white">
                            <h3 className="text-sm font-bold text-gray-800 mb-4">Net Profit Trend</h3>
                            <div className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={reportData}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f5f5f5" />
                                        <XAxis dataKey="period" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                                        <Tooltip formatter={(v) => `₹${v.toLocaleString()}`} />
                                        <Legend iconType="circle" iconSize={8} />
                                        <Line
                                            type="monotone"
                                            dataKey="profitLoss"
                                            name="Net Profit"
                                            stroke="#6366f1"
                                            strokeWidth={2.5}
                                            dot={{ r: 4, fill: '#6366f1', strokeWidth: 1.5, stroke: '#fff' }}
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>

                    {/* Data Table */}
                    <div className="card bg-white overflow-hidden">
                        <div className="px-5 py-4 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
                            <h3 className="text-sm font-bold text-gray-800">Summary Details</h3>
                            <button
                                onClick={() => window.print()}
                                className="flex items-center gap-1 text-xs font-bold text-emerald-600 hover:text-emerald-700 transition-colors"
                            >
                                <Download size={14} /> Print Report
                            </button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full whitespace-nowrap">
                                <thead>
                                    <tr className="bg-gray-50">
                                        <th className="px-5 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Period</th>
                                        <th className="px-5 py-3 text-right text-xs font-semibold text-gray-400 uppercase tracking-wider">Income</th>
                                        <th className="px-5 py-3 text-right text-xs font-semibold text-gray-400 uppercase tracking-wider">Expenses</th>
                                        <th className="px-5 py-3 text-right text-xs font-semibold text-gray-400 uppercase tracking-wider">Net Profit</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {reportData.map((row, idx) => (
                                        <tr key={idx} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="px-5 py-3 text-xs font-bold text-gray-700">{row.period}</td>
                                            <td className="px-5 py-3 text-right text-xs font-semibold text-emerald-600">₹{row.totalIncome.toLocaleString()}</td>
                                            <td className="px-5 py-3 text-right text-xs font-semibold text-red-500">₹{row.totalExpenses.toLocaleString()}</td>
                                            <td className={`px-5 py-3 text-right text-xs font-bold ${row.profitLoss >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                                                ₹{row.profitLoss.toLocaleString()}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

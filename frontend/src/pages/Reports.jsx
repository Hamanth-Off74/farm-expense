import { useState, useEffect } from 'react';
import api from '../api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Filter, Download, Calendar } from 'lucide-react';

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
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Financial Reports</h1>
                    <p className="text-gray-500">Analyze your farm's performance over time</p>
                </div>

                <div className="flex items-center gap-3">
                    <div className="flex bg-white rounded-xl shadow-sm border border-gray-100 p-1">
                        {['weekly', 'monthly', 'yearly'].map((p) => (
                            <button
                                key={p}
                                onClick={() => setPeriod(p)}
                                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${period === p
                                        ? 'bg-prime text-white shadow-md'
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
                        className="bg-white border border-gray-100 rounded-xl px-4 py-2 shadow-sm font-medium outline-none focus:ring-2 focus:ring-prime/20"
                    >
                        {[2023, 2024, 2025, 2026].map(y => (
                            <option key={y} value={y}>{y}</option>
                        ))}
                    </select>
                </div>
            </div>

            {loading ? (
                <div className="flex h-96 items-center justify-center">
                    <div className="w-12 h-12 border-4 border-prime border-t-transparent rounded-full animate-spin"></div>
                </div>
            ) : reportData.length === 0 ? (
                <div className="bg-white p-20 rounded-3xl border border-dashed border-gray-300 text-center">
                    <Calendar className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                    <p className="text-gray-500 font-medium">No data available for the selected period.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-8">
                    {/* Income vs Expenses Bar Chart */}
                    <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                        <h3 className="text-lg font-bold text-gray-800 mb-8">Income vs Expenses Comparison</h3>
                        <div className="h-[400px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={reportData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                    <XAxis dataKey="period" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                                    <Tooltip
                                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                        cursor={{ fill: '#f8fafc' }}
                                    />
                                    <Legend iconType="circle" />
                                    <Bar dataKey="totalIncome" name="Income" fill="#10B981" radius={[6, 6, 0, 0]} />
                                    <Bar dataKey="totalExpenses" name="Expenses" fill="#EF4444" radius={[6, 6, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Profit Trend Line Chart */}
                    <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                        <h3 className="text-lg font-bold text-gray-800 mb-8">Net Profit Trend</h3>
                        <div className="h-[400px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={reportData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                    <XAxis dataKey="period" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                                    <Tooltip
                                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                    />
                                    <Legend iconType="circle" />
                                    <Line
                                        type="monotone"
                                        dataKey="profitLoss"
                                        name="Net Profit"
                                        stroke="#8B5CF6"
                                        strokeWidth={4}
                                        dot={{ r: 6, fill: '#8B5CF6', strokeWidth: 2, stroke: '#fff' }}
                                        activeDot={{ r: 8 }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Data Table */}
                    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="px-8 py-6 border-b border-gray-50 flex justify-between items-center">
                            <h3 className="text-lg font-bold text-gray-800">Summary Data</h3>
                            <button
                                onClick={() => window.print()}
                                className="flex items-center gap-2 text-sm font-bold text-prime hover:text-sec transition-colors"
                            >
                                <Download size={16} /> Print Report
                            </button>
                        </div>
                        <table className="w-full">
                            <thead className="bg-gray-50/50">
                                <tr>
                                    <th className="text-left py-4 px-8 text-xs font-bold text-gray-400 uppercase tracking-wider">Period</th>
                                    <th className="text-right py-4 px-8 text-xs font-bold text-gray-400 uppercase tracking-wider">Income</th>
                                    <th className="text-right py-4 px-8 text-xs font-bold text-gray-400 uppercase tracking-wider">Expenses</th>
                                    <th className="text-right py-4 px-8 text-xs font-bold text-gray-400 uppercase tracking-wider">Net Profit</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {reportData.map((row, idx) => (
                                    <tr key={idx} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="py-4 px-8 font-bold text-gray-700">{row.period}</td>
                                        <td className="py-4 px-8 text-right font-semibold text-emerald-600">₹{row.totalIncome.toLocaleString()}</td>
                                        <td className="py-4 px-8 text-right font-semibold text-red-500">₹{row.totalExpenses.toLocaleString()}</td>
                                        <td className={`py-4 px-8 text-right font-bold ${row.profitLoss >= 0 ? 'text-prime' : 'text-red-600'}`}>
                                            ₹{row.profitLoss.toLocaleString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}

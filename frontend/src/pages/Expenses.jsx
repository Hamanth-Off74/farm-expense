import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../api';
import { translations } from '../i18n/translations';
import { Plus, Trash2, Filter, FileText, Image as ImageIcon, X, ScanLine } from 'lucide-react';
import { useLanguage } from '../i18n';
import VoiceInput from '../components/VoiceInput';
import BillScanner from '../components/BillScanner';

export default function Expenses() {
    const { t } = useLanguage();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showScanner, setShowScanner] = useState(false);
    const [showModal, setShowModal] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        amount: '',
        type: '',
        crop: '',
        notes: '',
        date: new Date().toISOString().split('T')[0],
        billImage: null
    });

    const location = useLocation();

    // Smart Translation Helper
    const autoTranslateCrop = (text) => {
        if (!text) return '';
        const cropMap = t('cropNames');
        if (!cropMap) return text;

        const enCrops = translations.en.cropNames;
        const entry = Object.entries(enCrops).find(([key, val]) =>
            key.toLowerCase() === text.toLowerCase()
        );

        if (entry) {
            return cropMap[entry[0]] || text;
        }
        return text;
    };

    const onCropChange = (val) => {
        const translated = autoTranslateCrop(val);
        setFormData({ ...formData, crop: translated });
    };

    useEffect(() => {
        fetchItems();
        if (new URLSearchParams(location.search).get('action') === 'add') {
            setShowModal(true);
        }
    }, [location.search]);

    const fetchItems = async () => {
        setLoading(true);
        try {
            const res = await api.get('/expenses');
            setItems(res.data.data || []);
        } catch (err) {
            console.error('Error fetching expenses:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm(t('expenses.confirmDelete') || 'Are you sure you want to delete this expense?')) return;
        try {
            await api.delete(`/expenses/${id}`);
            setItems(items.filter(item => item._id !== id));
        } catch (err) {
            console.error(err);
        }
    };

    const handleScanComplete = (data) => {
        setShowScanner(false);
        const typeMap = {
            'seed': 'Seeds',
            'fertilizer': 'Fertilizer',
            'pesticide': 'Pesticides',
            'labor': 'Labor',
            'irrigation': 'Irrigation',
            'equipment': 'Equipment',
            'transport': 'Transportation',
            'other': 'Other'
        };

        setFormData(prev => ({
            ...prev,
            amount: data.totalAmount ? String(data.totalAmount) : prev.amount,
            crop: data.cropName ? autoTranslateCrop(data.cropName) : prev.crop,
            type: typeMap[data.expenseType] || prev.type,
            date: data.date || prev.date,
            notes: [
                data.vendor ? `Vendor: ${data.vendor}` : '',
                data.items ? `Items: ${data.items}` : '',
                data.notes || '',
            ].filter(Boolean).join(' | ') || prev.notes,
        }));
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const data = new FormData();
            data.append('amount', formData.amount);
            data.append('type', formData.type);
            data.append('crop', formData.crop);
            data.append('notes', formData.notes);
            data.append('date', formData.date);
            if (formData.billImage) {
                data.append('billImage', formData.billImage);
            }

            await api.post('/expenses', data);

            setShowModal(false);
            fetchItems();
            setFormData({ amount: '', type: '', crop: '', notes: '', date: new Date().toISOString().split('T')[0], billImage: null });
        } catch (err) {
            console.error(err);
            const errMsg = err.response?.data?.message || err.response?.data?.error || err.message;
            alert(`${t('expenses.errorAdding')}: ${errMsg}`);
        }
    };

    const filteredItems = items.filter(item =>
        (item.crop && item.crop.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (item.notes && item.notes.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (item.type && item.type.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <div className="space-y-6">
            {showScanner && (
                <BillScanner
                    onScanComplete={handleScanComplete}
                    onClose={() => setShowScanner(false)}
                />
            )}

            {/* Clean Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-gray-100">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">{t('expenses.title')}</h1>
                    <p className="text-sm text-gray-500 mt-1">{t('expenses.subtitle')}</p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setShowScanner(true)}
                        className="btn-secondary"
                        title="Scan a bill to auto-fill expense"
                    >
                        <ScanLine size={16} />
                        <span>Scan Bill</span>
                    </button>
                    <button
                        onClick={() => setShowModal(true)}
                        className="btn-primary"
                    >
                        <Plus size={16} />
                        <span>{t('expenses.addExpense')}</span>
                    </button>
                </div>
            </div>

            {/* Search Filter bar */}
            <div className="flex bg-white p-2 rounded-xl border border-gray-100 shadow-sm max-w-md">
                <VoiceInput
                    placeholder={t('expenses.searchPlaceholder') || 'Search expenses by crop or notes...'}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            {/* List / Table */}
            <div className="card bg-white overflow-hidden">
                {loading ? (
                    <div className="p-8 text-center text-gray-500">{t('loading')}</div>
                ) : filteredItems.length === 0 ? (
                    <div className="p-12 text-center">
                        <div className="bg-gray-50 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-100">
                            <Filter className="text-gray-400" size={18} />
                        </div>
                        <h3 className="text-sm font-bold text-gray-800">{t('expenses.noExpenses')}</h3>
                        <p className="text-xs text-gray-400 mt-1">{searchTerm ? 'No matches found.' : t('expenses.startAdding')}</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full whitespace-nowrap">
                            <thead className="bg-gray-50 border-b border-gray-100">
                                <tr>
                                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">{t('date')}</th>
                                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">{t('expenses.crop')}</th>
                                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">{t('expenses.expenseType')}</th>
                                    <th className="px-5 py-3 text-right text-xs font-semibold text-gray-400 uppercase tracking-wider">{t('amount')}</th>
                                    <th className="px-5 py-3 text-right text-xs font-semibold text-gray-400 uppercase tracking-wider">{t('actions')}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {filteredItems.map((item) => (
                                    <tr key={item._id} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="py-3.5 px-5 text-gray-500 text-xs font-medium">
                                            {new Date(item.date).toLocaleDateString()}
                                        </td>
                                        <td className="py-3.5 px-5 font-semibold text-sm text-gray-800">{item.crop}</td>
                                        <td className="py-3.5 px-5">
                                            <span className="badge-red text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded">
                                                {item.type || 'Other'}
                                            </span>
                                        </td>
                                        <td className="py-3.5 px-5 text-right font-bold text-sm text-red-600">
                                            ₹{item.amount.toLocaleString()}
                                        </td>
                                        <td className="py-3.5 px-5 text-right">
                                            <div className="flex justify-end items-center space-x-1.5">
                                                {item.billImage && (
                                                    <a
                                                        href={`${import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000'}/${item.billImage}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-gray-400 hover:text-emerald-600 transition-colors p-1.5 rounded-lg hover:bg-gray-100"
                                                        title={t('viewBill')}
                                                    >
                                                        <ImageIcon size={16} />
                                                    </a>
                                                )}
                                                <button
                                                    onClick={() => handleDelete(item._id)}
                                                    className="text-gray-400 hover:text-red-600 transition-colors p-1.5 rounded-lg hover:bg-red-50"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-2xl shadow-modal w-full max-w-md p-6 border border-gray-100">
                        <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-5">
                            <h2 className="text-base font-bold text-gray-900">{t('expenses.addEntry')}</h2>
                            <button onClick={() => setShowModal(false)} className="p-1 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600">
                                <X size={16} />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">{t('date')}</label>
                                <input
                                    type="date"
                                    required
                                    className="form-input"
                                    value={formData.date}
                                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">{t('expenses.cropName')}</label>
                                <VoiceInput
                                    placeholder={t('expenses.cropPlaceholder')}
                                    value={formData.crop}
                                    onChange={(e) => onCropChange(e.target.value)}
                                    onTranscript={(text) => onCropChange(text)}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">{t('amount')} (₹)</label>
                                <VoiceInput
                                    placeholder="Enter amount..."
                                    value={formData.amount}
                                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                    onTranscript={(text) => {
                                        const num = text.replace(/[^0-9]/g, '');
                                        if (num) setFormData(prev => ({ ...prev, amount: num }));
                                    }}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">{t('expenses.expenseType')}</label>
                                <select
                                    className="form-input"
                                    value={formData.type}
                                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                    required
                                >
                                    <option value="">{t('expenses.selectType')}</option>
                                    <option value="Seeds">{t('expenses.types.seeds')}</option>
                                    <option value="Fertilizer">{t('expenses.types.fertilizer')}</option>
                                    <option value="Pesticides">{t('expenses.types.pesticides')}</option>
                                    <option value="Labor">{t('expenses.types.labor')}</option>
                                    <option value="Irrigation">{t('expenses.types.irrigation')}</option>
                                    <option value="Equipment">{t('expenses.types.equipment')}</option>
                                    <option value="Transportation">{t('expenses.types.transportation')}</option>
                                    <option value="Other">{t('expenses.types.other')}</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">{t('expenses.notesOptional')}</label>
                                <VoiceInput
                                    placeholder={t('expenses.notesPlaceholder')}
                                    value={formData.notes}
                                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">{t('uploadBill')}</label>
                                <div className="mt-1 flex items-center">
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        id="bill-upload"
                                        onChange={(e) => setFormData({ ...formData, billImage: e.target.files[0] })}
                                    />
                                    <label
                                        htmlFor="bill-upload"
                                        className="cursor-pointer flex items-center space-x-2 bg-gray-50 border border-gray-200 border-dashed rounded-lg px-4 py-2 w-full hover:bg-gray-100 transition-colors"
                                    >
                                        <FileText size={18} className="text-gray-400" />
                                        <span className="text-xs text-gray-500 truncate">
                                            {formData.billImage ? formData.billImage.name : t('uploadBill')}
                                        </span>
                                    </label>
                                    {formData.billImage && (
                                        <button
                                            type="button"
                                            onClick={() => setFormData({ ...formData, billImage: null })}
                                            className="ml-2 p-2 text-red-500 hover:bg-red-50 rounded-lg"
                                        >
                                            <X size={16} />
                                        </button>
                                    )}
                                </div>
                            </div>

                            <div className="flex gap-3 pt-3">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="btn-secondary flex-1 justify-center"
                                >
                                    {t('cancel')}
                                </button>
                                <button
                                    type="submit"
                                    className="btn-primary flex-1 justify-center"
                                >
                                    {t('save')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div >
            )}
        </div >
    );
}

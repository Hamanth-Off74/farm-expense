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
        // Find English crop name key
        const cropMap = t('cropNames');
        if (!cropMap) return text;

        // If user typed English, translate it
        // We need to look up in English keys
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
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm(t('expenses.deleteConfirm'))) return;
        try {
            await api.delete(`/expenses/${id}`);
            setItems(items.filter(item => item._id !== id));
        } catch (err) {
            console.error(err);
        }
    };

    // Called when BillScanner returns extracted data
    const handleScanComplete = (data) => {
        // Map scanned category → expense type enum
        const typeMap = {
            'Fertilizer': 'Fertilizer',
            'Seeds': 'Seeds',
            'Pesticides': 'Pesticides',
            'Labor': 'Labor',
            'Equipment': 'Equipment',
            'Irrigation': 'Irrigation',
            'Transportation': 'Transportation',
            'Other': 'Other',
        };
        setFormData(prev => ({
            ...prev,
            amount: data.amount ? String(data.amount) : prev.amount,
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

            await api.post('/expenses', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            setShowModal(false);
            fetchItems();
            setFormData({ amount: '', type: '', crop: '', notes: '', date: new Date().toISOString().split('T')[0], billImage: null });
        } catch (err) {
            console.error(err);
            alert(t('expenses.errorAdding'));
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

            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-prime to-sec bg-clip-text text-transparent capitalize">
                        {t('expenses.title')}
                    </h1>
                    <p className="text-gray-500">{t('expenses.subtitle')}</p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setShowScanner(true)}
                        className="flex items-center space-x-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-4 py-2 rounded-xl shadow-lg hover:shadow-xl transition-all"
                        title="Scan a bill to auto-fill expense"
                    >
                        <ScanLine size={18} />
                        <span className="hidden sm:inline text-sm font-medium">Scan Bill</span>
                    </button>
                    <button
                        onClick={() => setShowModal(true)}
                        className="flex items-center space-x-2 bg-gradient-to-r from-prime to-sec text-white px-5 py-2 rounded-xl shadow-lg hover:shadow-xl transition-all"
                    >
                        <Plus size={20} />
                        <span>{t('expenses.addExpense')}</span>
                    </button>
                </div>
            </div>

            <div className="flex flex-col md:flex-row gap-4">
                <VoiceInput
                    placeholder={t('expenses.searchPlaceholder') || 'Search expenses by crop or notes...'}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                {loading ? (
                    <div className="p-8 text-center text-gray-500">{t('loading')}</div>
                ) : filteredItems.length === 0 ? (
                    <div className="p-12 text-center">
                        <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Filter className="text-gray-400" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900">{t('expenses.noExpenses')}</h3>
                        <p className="text-gray-500 mt-1">{searchTerm ? 'No matches found.' : t('expenses.startAdding')}</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full whitespace-nowrap">
                            <thead className="bg-gray-50 border-b border-gray-100">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('date')}</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('expenses.crop')}</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('expenses.expenseType')}</th>
                                    <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('amount')}</th>
                                    <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('actions')}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {filteredItems.map((item) => (
                                    <tr key={item._id} className="hover:bg-gray-50 transition-colors">
                                        <td className="py-4 px-6 text-gray-600 text-sm">
                                            {new Date(item.date).toLocaleDateString()}
                                        </td>
                                        <td className="py-4 px-6 font-medium text-gray-900">{item.crop}</td>
                                        <td className="py-4 px-6">
                                            <span className="bg-red-50 text-red-700 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide">
                                                {item.type || 'Other'}
                                            </span>
                                        </td>
                                        <td className="py-4 px-6 text-right font-bold text-red-500">
                                            ₹{item.amount.toLocaleString()}
                                        </td>
                                        <td className="py-4 px-6 text-right">
                                            <div className="flex justify-end items-center space-x-2">
                                                {item.billImage && (
                                                    <a
                                                        href={`http://localhost:5000/${item.billImage}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-prime hover:text-sec transition-colors p-2"
                                                        title={t('viewBill')}
                                                    >
                                                        <ImageIcon size={18} />
                                                    </a>
                                                )}
                                                <button
                                                    onClick={() => handleDelete(item._id)}
                                                    className="text-gray-400 hover:text-red-500 transition-colors p-2"
                                                >
                                                    <Trash2 size={18} />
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

            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 animate-in fade-in zoom-in duration-200">
                        <h2 className="text-2xl font-bold mb-6">{t('expenses.addEntry')}</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">{t('date')}</label>
                                <input
                                    type="date"
                                    required
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-prime outline-none"
                                    value={formData.date}
                                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">{t('expenses.cropName')}</label>
                                <VoiceInput
                                    placeholder={t('expenses.cropPlaceholder')}
                                    value={formData.crop}
                                    onChange={(e) => onCropChange(e.target.value)}
                                    onTranscript={(text) => onCropChange(text)}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">{t('amount')} (₹)</label>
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
                                <label className="block text-sm font-medium text-gray-700 mb-1">{t('expenses.expenseType')}</label>
                                <select
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-prime outline-none"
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
                                <label className="block text-sm font-medium text-gray-700 mb-1">{t('expenses.notesOptional')}</label>
                                <VoiceInput
                                    placeholder={t('expenses.notesPlaceholder')}
                                    value={formData.notes}
                                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">{t('uploadBill')}</label>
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
                                        className="cursor-pointer flex items-center space-x-2 bg-gray-50 border border-gray-300 border-dashed rounded-lg px-4 py-2 w-full hover:bg-gray-100 transition-colors"
                                    >
                                        <FileText size={18} className="text-gray-400" />
                                        <span className="text-sm text-gray-500 truncate">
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

                            <div className="flex gap-3 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                                >
                                    {t('cancel')}
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 py-2 text-white bg-prime rounded-lg hover:bg-opacity-90 transition-colors shadow-lg shadow-prime/30"
                                >
                                    {t('save')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div >
            )
            }
        </div >
    );
}

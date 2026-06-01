import { useState, useEffect } from 'react';
import { Search, MapPin, TrendingUp, AlertCircle, RefreshCw } from 'lucide-react';
import api from '../api';
import { useLanguage } from '../i18n';
import VoiceInput from '../components/VoiceInput';

export default function DailyPrices() {
    const { t } = useLanguage();
    const [prices, setPrices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchCrop, setSearchCrop] = useState('');
    const [filterState, setFilterState] = useState('');
    const [searchDistrict, setSearchDistrict] = useState('');
    const [displayCount, setDisplayCount] = useState(100);
    const { language } = useLanguage(); // Get current language
    const [priceUnit, setPriceUnit] = useState(100); // Default to 100kg (1 Quintal)

    const IN_STATES = [
        "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
        "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka",
        "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram",
        "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
        "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"
    ];

    const fetchPrices = async (overrides = {}) => {
        try {
            setLoading(true);
            setError(null);
            const params = new URLSearchParams();

            const crop = overrides.crop !== undefined ? overrides.crop : searchCrop;
            const dist = overrides.district !== undefined ? overrides.district : searchDistrict;
            const state = overrides.state !== undefined ? overrides.state : filterState;

            if (crop) params.append('commodity', crop);
            if (dist) params.append('district', dist);
            if (state) params.append('state', state);

            const response = await api.get(`/daily-prices?${params.toString()}`);
            setDisplayCount(100);
            if (response.data.success) {
                setPrices(response.data.records);
            } else {
                setError('Failed to load prices');
                setPrices([]);
            }
        } catch (err) {
            const serverMessage = err.response && err.response.data && err.response.data.message;
            setError(serverMessage || 'Error connecting to the Government API.');
            setPrices([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPrices();
    }, [filterState]);

    const handleSearch = (e) => {
        if (e) e.preventDefault();
        fetchPrices();
    };

    const formatPrice = (price) => {
        if (!price) return '0.00';
        return ((parseFloat(price) / 100) * priceUnit).toLocaleString('en-IN', { maximumFractionDigits: 2, minimumFractionDigits: 2 });
    };

    const getUnitLabel = () => {
        if (priceUnit === 1) return t('amount') + ' Per 1 Kg';
        if (priceUnit === 100) return t('amount') + ' ' + (t('incomes.units.quintal') || 'Per Quintal');
        return t('amount') + ` Per ${priceUnit} Kg`;
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                        <TrendingUp className="text-prime" />
                        {t('nav.dailyPrices') || 'Daily Prices'}
                    </h1>
                    <p className="text-gray-500 text-sm mt-1">{t('dashboard.subtitle') || 'Live Mandi Prices'}</p>
                </div>
                <button
                    onClick={() => fetchPrices()}
                    className="flex items-center gap-2 bg-white text-gray-700 font-medium px-4 py-2 rounded-xl shadow-sm border border-gray-200 hover:bg-gray-50 transition-colors"
                >
                    <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
                    {t('nav.dailyPrices') ? t('nav.dailyPrices').includes('Price') ? 'Refresh' : 'புதுப்பி' : 'Refresh'}
                </button>
            </div>

            {/* Filters */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-6 transition-all hover:shadow-md">
                <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-400 uppercase ml-1">{t('expenses.crop') || 'Crop'}</label>
                        <VoiceInput
                            placeholder="e.g. Onion, Wheat..."
                            value={searchCrop}
                            onChange={(e) => setSearchCrop(e.target.value)}
                            onTranscript={(t) => { setSearchCrop(t); fetchPrices({ crop: t }); }}
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-400 uppercase ml-1">{t('district') || 'District'}</label>
                        <VoiceInput
                            placeholder="e.g. Pune, Salem..."
                            value={searchDistrict}
                            onChange={(e) => setSearchDistrict(e.target.value)}
                            onTranscript={(t) => { setSearchDistrict(t); fetchPrices({ district: t }); }}
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-400 uppercase ml-1">State</label>
                        <select
                            value={filterState}
                            onChange={(e) => setFilterState(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-prime/50 focus:border-prime transition-shadow appearance-none bg-white font-medium shadow-sm"
                        >
                            <option value="">All States</option>
                            {IN_STATES.map(state => (
                                <option key={state} value={state}>{state}</option>
                            ))}
                        </select>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-400 uppercase ml-1">{t('incomes.unit') || 'Show Price'}</label>
                        <select
                            value={priceUnit}
                            onChange={(e) => setPriceUnit(Number(e.target.value))}
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-prime/50 focus:border-prime transition-shadow appearance-none bg-white font-medium shadow-sm"
                        >
                            <option value={1}>{t('amount')} Per 1 Kg</option>
                            <option value={5}>{t('amount')} Per 5 Kg</option>
                            <option value={10}>{t('amount')} Per 10 Kg</option>
                            <option value={20}>{t('amount')} Per 20 Kg</option>
                            <option value={50}>{t('amount')} Per 50 Kg ({t('incomes.units.bundles') || 'Bag'})</option>
                            <option value={100}>{t('amount')} Per 100 Kg ({t('incomes.units.quintal') || 'Quintal'})</option>
                        </select>
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-prime text-white font-bold px-8 py-3 rounded-xl shadow-lg shadow-prime/20 hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 h-[50px]"
                    >
                        <Search size={20} />
                        {t('auth.login') ? t('auth.login').length > 5 ? 'Search' : 'தேடு' : 'Search'}
                    </button>
                </form>
            </div>

            {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-xl flex items-center gap-3">
                    <AlertCircle size={20} />
                    <p>{error}</p>
                </div>
            )}

            {/* Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full whitespace-nowrap">
                        <thead className="bg-gray-50 border-b border-gray-100">
                            <tr>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('expenses.crop') || 'Commodity'}</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('incomes.buyer') || 'Market'}</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('profile.location') || 'State'}</th>
                                <th className="px-6 py-4 text-center text-xs font-semibold text-prime uppercase tracking-wider bg-prime/5">{t('amount')} / Kg (₹)</th>
                                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Min (₹)</th>
                                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Max (₹)</th>
                                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Mandi Price (₹)</th>
                                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('date')}</th>
                                <th className="px-6 py-4 text-center text-[10px] bg-prime/5 text-prime rounded-t-lg">{t('incomes.unit')}: {getUnitLabel()}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr>
                                    <td colSpan="9" className="px-6 py-8 text-center text-gray-500">
                                        <div className="flex justify-center items-center gap-3">
                                            <div className="w-6 h-6 border-2 border-prime border-t-transparent rounded-full animate-spin"></div>
                                            {t('loading') || 'Fetching live market prices...'}
                                        </div>
                                    </td>
                                </tr>
                            ) : prices.length === 0 ? (
                                <tr>
                                    <td colSpan="9" className="px-6 py-8 text-center text-gray-500">
                                        {t('noData') || 'No prices found for the selected criteria.'}
                                    </td>
                                </tr>
                            ) : (
                                prices.slice(0, displayCount).map((item, index) => (
                                    <tr key={index} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="font-medium text-gray-900">
                                                {t('cropNames')?.[item.commodity] || item.commodity}
                                            </div>
                                            <div className="text-xs text-gray-500">{item.variety}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-gray-900">{item.market}</div>
                                            <div className="text-xs text-gray-500">{item.district}</div>
                                        </td>
                                        <td className="px-6 py-4 text-gray-700">
                                            {item.state}
                                        </td>
                                        <td className="px-6 py-4 text-center font-bold text-prime bg-prime/5">
                                            ₹{((parseFloat(item.modal_price) || 0) / 100).toFixed(2)}
                                        </td>
                                        <td className="px-6 py-4 text-right text-gray-700">
                                            {formatPrice(item.min_price)}
                                        </td>
                                        <td className="px-6 py-4 text-right text-gray-700">
                                            {formatPrice(item.max_price)}
                                        </td>
                                        <td className="px-6 py-4 text-right font-semibold text-emerald-600">
                                            ₹{formatPrice(item.modal_price)}
                                        </td>
                                        <td className="px-6 py-4 text-right text-xs text-gray-500">
                                            {item.arrival_date}
                                        </td>
                                        <td className="px-6 py-4 bg-prime/5 text-center text-[10px] text-prime font-bold">
                                            {priceUnit} Kg
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Load More Button */}
            {
                !loading && prices.length > displayCount && (
                    <div className="flex justify-center mt-6">
                        <button
                            onClick={() => setDisplayCount(prev => prev + 200)}
                            className="bg-white border border-gray-200 text-prime font-semibold px-6 py-2 rounded-xl shadow-sm hover:bg-gray-50 hover:border-prime transition-all"
                        >
                            Load More Results (Showing {displayCount} of {prices.length})
                        </button>
                    </div>
                )
            }
        </div >
    );
}

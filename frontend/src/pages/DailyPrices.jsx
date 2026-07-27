import { useState, useEffect } from 'react';
import { Search, MapPin, TrendingUp, AlertCircle, RefreshCw } from 'lucide-react';
import api from '../api';
import { useLanguage } from '../i18n';
import VoiceInput from '../components/VoiceInput';

const POPULAR_CROPS = ["All", "Paddy", "Wheat", "Onion", "Potato", "Tomato", "Cotton", "Turmeric", "Banana", "Coconut"];

export default function DailyPrices() {
    const { t } = useLanguage();
    const [prices, setPrices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchCrop, setSearchCrop] = useState('');
    const [filterState, setFilterState] = useState('');
    const [searchDistrict, setSearchDistrict] = useState('');
    const [displayCount, setDisplayCount] = useState(100);
    const { language } = useLanguage();
    const [priceUnit, setPriceUnit] = useState(100); // Default to 100kg (1 Quintal)

    const [userLocation, setUserLocation] = useState('');
    const [initialLoaded, setInitialLoaded] = useState(false);

    const IN_STATES = [
        "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
        "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka",
        "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram",
        "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
        "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"
    ];

    const STATE_DISTRICTS_MAP = {
        "Tamil Nadu": ["chennai", "coimbatore", "cuddalore", "dharmapuri", "dindigul", "erode", "kanchipuram", "kanyakumari", "karur", "krishnagiri", "madurai", "nagapattinam", "namakkal", "perambalur", "pudukkottai", "ramanathapuram", "salem", "sivaganga", "thanjavur", "theni", "thoothukudi", "tiruchirappalli", "tirunelveli", "tiruppur", "tiruvallur", "tiruvannamalai", "tiruvarur", "vellore", "viluppuram", "virudhunagar"],
        "Maharashtra": ["mumbai", "pune", "nagpur", "nashik", "thane", "aurangabad", "solapur", "kolhapur", "amravati", "nanded", "jalgaon", "akola", "sangli", "satara", "ahmednagar", "latur", "dhule", "chandrapur"],
        "Karnataka": ["bangalore", "mysore", "hubli-dharwad", "mangalore", "belgaum", "davangere", "bellary", "shimoga", "tumkur", "gulgarga", "bidar", "hassan", "kolar", "mandya", "udupi", "chikmagalur", "bagalkot"],
        "Uttar Pradesh": ["lucknow", "kanpur", "ghaziabad", "agra", "varanasi", "meerut", "allahabad", "bareilly", "aligarh", "moradabad", "saharanpur", "gorakhpur", "jhansi", "noida", "firozabad", "muzaffarnagar"],
        "Gujarat": ["ahmedabad", "surat", "vadodara", "rajkot", "bhavnagar", "jamnagar", "gandhinagar", "junagadh", "gandhidham", "anand", "navsari", "morbi", "bharuch", "valsad", "gondal"],
        "Punjab": ["ludhiana", "amritsar", "jalandhar", "patiala", "bathinda", "mohali", "hoshiarpur", "pathankot", "moga", "abohar", "phagwara"],
        "Rajasthan": ["jaipur", "jodhpur", "kota", "bikaner", "ajmer", "udaipur", "bhilwara", "alwar", "sikar", "sri ganganagar", "bharatpur", "pali", "barmer"],
        "Andhra Pradesh": ["visakhapatnam", "vijayawada", "guntur", "nellore", "kurnool", "kakinada", "tirupati", "anantapur", "eluru"],
        "Telangana": ["hyderabad", "warangal", "nizamabad", "khammam", "karimnagar", "ramagundam", "mahbubnagar"]
    };

    const parseUserLocation = (locStr) => {
        if (!locStr) return { state: '', district: '' };
        const cleanLoc = locStr.trim().toLowerCase();
        let matchedState = IN_STATES.find(s => cleanLoc.includes(s.toLowerCase()));
        if (!matchedState) {
            for (const [st, dists] of Object.entries(STATE_DISTRICTS_MAP)) {
                if (dists.some(d => cleanLoc.includes(d))) {
                    matchedState = st;
                    break;
                }
            }
        }
        return { state: matchedState || '', district: '' };
    };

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
        const loadUserAndFetch = async () => {
            try {
                const res = await api.get('/auth/me');
                if (res.data.success && res.data.user && res.data.user.location) {
                    const locStr = res.data.user.location;
                    setUserLocation(locStr);
                    const { state, district } = parseUserLocation(locStr);
                    
                    if (state) setFilterState(state);
                    if (district) setSearchDistrict(district);
                    
                    await fetchPrices({ state, district });
                } else {
                    await fetchPrices();
                }
            } catch (err) {
                console.error('Error fetching user location', err);
                await fetchPrices();
            } finally {
                setInitialLoaded(true);
            }
        };
        loadUserAndFetch();
    }, []);

    useEffect(() => {
        if (initialLoaded) {
            fetchPrices();
        }
    }, [filterState]);

    const detectBrowserLocation = () => {
        if (!navigator.geolocation) {
            alert("Geolocation is not supported by your browser.");
            return;
        }

        setLoading(true);
        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;
                try {
                    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
                    const data = await res.json();
                    
                    if (data && data.address) {
                        const stateName = data.address.state || '';
                        const districtName = data.address.state_district || data.address.county || data.address.city || '';
                        
                        let state = '';
                        let district = '';
                        
                        if (stateName) {
                            const matchedState = IN_STATES.find(s => s.toLowerCase() === stateName.toLowerCase().replace(' & ', ' and '));
                            if (matchedState) state = matchedState;
                        }
                        
                        if (districtName) {
                            district = districtName.replace(' District', '');
                        }
                        
                        setFilterState(state);
                        setSearchDistrict('');
                        
                        await fetchPrices({ state, district: '' });
                        
                        const detectedLabel = `${district ? district + ', ' : ''}${state || stateName}`;
                        if (window.confirm(`Detected Location: ${detectedLabel}. Would you like to update your profile location to this?`)) {
                            await api.put('/auth/update', { location: detectedLabel });
                            setUserLocation(detectedLabel);
                        }
                    } else {
                        alert("Could not determine address from coordinates.");
                    }
                } catch (err) {
                    console.error("Nominatim reverse geocoding error:", err);
                    alert("Error detecting location address.");
                } finally {
                    setLoading(false);
                }
            },
            (error) => {
                console.error("Geolocation error:", error);
                alert("Permission denied or location detection failed.");
                setLoading(false);
            }
        );
    };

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
            {/* Clean Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-gray-100">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        {t('nav.dailyPrices') || 'Daily Prices'}
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">{t('dashboard.subtitle') || 'Live Mandi Prices'}</p>
                </div>
                <button
                    onClick={() => fetchPrices()}
                    className="btn-secondary"
                >
                    <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
                    <span>Refresh Mandi Prices</span>
                </button>
            </div>

            {/* Selected Location Alert */}
            {userLocation && (
                <div className="bg-emerald-50 border border-emerald-100 p-3.5 rounded-xl flex items-center justify-between gap-3 shadow-sm">
                    <div className="flex items-center gap-2.5 text-emerald-800">
                        <MapPin size={16} className="text-emerald-600" />
                        <span className="text-xs font-semibold">Showing prices near: <span className="font-bold">{userLocation}</span></span>
                    </div>
                    <button
                        onClick={() => {
                            setFilterState('');
                            setSearchDistrict('');
                            fetchPrices({ state: '', district: '' });
                            setUserLocation('');
                        }}
                        className="text-xs font-bold text-emerald-700 hover:underline"
                    >
                        Show All Mandis
                    </button>
                </div>
            )}

            {/* Filters */}
            <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
                <form onSubmit={handleSearch} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 items-end">
                    <div className="space-y-1">
                        <label className="text-2xs font-bold text-gray-400 uppercase tracking-wide ml-0.5">{t('expenses.crop') || 'Crop'}</label>
                        <VoiceInput
                            placeholder="e.g. Onion, Wheat..."
                            value={searchCrop}
                            onChange={(e) => setSearchCrop(e.target.value)}
                            onTranscript={(t) => { setSearchCrop(t); fetchPrices({ crop: t }); }}
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="text-2xs font-bold text-gray-400 uppercase tracking-wide ml-0.5">{t('district') || 'District'}</label>
                        <VoiceInput
                            placeholder="e.g. Pune, Salem..."
                            value={searchDistrict}
                            onChange={(e) => setSearchDistrict(e.target.value)}
                            onTranscript={(t) => { setSearchDistrict(t); fetchPrices({ district: t }); }}
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="text-2xs font-bold text-gray-400 uppercase tracking-wide ml-0.5">State</label>
                        <select
                            value={filterState}
                            onChange={(e) => setFilterState(e.target.value)}
                            className="form-input"
                        >
                            <option value="">All States</option>
                            {IN_STATES.map(state => (
                                <option key={state} value={state}>{state}</option>
                            ))}
                        </select>
                    </div>

                    <div className="space-y-1">
                        <label className="text-2xs font-bold text-gray-400 uppercase tracking-wide ml-0.5">{t('incomes.unit') || 'Show Price'}</label>
                        <select
                            value={priceUnit}
                            onChange={(e) => setPriceUnit(Number(e.target.value))}
                            className="form-input"
                        >
                            <option value={1}>{t('amount')} Per 1 Kg</option>
                            <option value={5}>{t('amount')} Per 5 Kg</option>
                            <option value={10}>{t('amount')} Per 10 Kg</option>
                            <option value={20}>{t('amount')} Per 20 Kg</option>
                            <option value={50}>{t('amount')} Per 50 Kg ({t('incomes.units.bundles') || 'Bag'})</option>
                            <option value={100}>{t('amount')} Per 100 Kg ({t('incomes.units.quintal') || 'Quintal'})</option>
                        </select>
                    </div>

                    <div className="flex gap-2">
                        <button
                            type="submit"
                            className="btn-primary justify-center flex-1"
                        >
                            <Search size={16} />
                            <span>Search</span>
                        </button>
                        <button
                            type="button"
                            onClick={detectBrowserLocation}
                            className="btn-secondary p-2.5"
                            title="Auto-detect location"
                        >
                            <MapPin size={16} className="text-emerald-600" />
                        </button>
                    </div>
                </form>
            </div>

            {/* Popular Crops horizontal chip list */}
            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col gap-2">
                <p className="text-2xs font-bold text-gray-400 uppercase tracking-wider ml-0.5">
                    {language === 'hi' ? 'लोकप्रिय फसलें' : language === 'ta' ? 'பிரபலமான பயிர்கள்' : 'Popular Crops'}
                </p>
                <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
                    {POPULAR_CROPS.map(crop => {
                        const isSelected = crop === "All" ? !searchCrop : searchCrop.toLowerCase() === crop.toLowerCase();
                        const displayName = crop === "All" 
                            ? (language === 'hi' ? 'सभी फसलें' : language === 'ta' ? 'அனைத்து பயிர்கள்' : 'All Crops') 
                            : (t('cropNames')?.[crop] || crop);
                        return (
                            <button
                                key={crop}
                                type="button"
                                onClick={() => {
                                    const val = crop === "All" ? "" : crop;
                                    setSearchCrop(val);
                                    fetchPrices({ crop: val });
                                }}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                                    isSelected
                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                        : 'bg-gray-50 text-gray-600 border border-transparent hover:bg-gray-100'
                                }`}
                            >
                                {displayName}
                            </button>
                        );
                    })}
                </div>
            </div>

            {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-xl flex items-center gap-3">
                    <AlertCircle size={20} />
                    <p>{error}</p>
                </div>
            )}

            {/* Table */}
            <div className="card bg-white overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full whitespace-nowrap">
                        <thead className="bg-gray-50 border-b border-gray-100">
                            <tr>
                                <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 tracking-wider uppercase">{t('expenses.crop') || 'Commodity'}</th>
                                <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 tracking-wider uppercase">{t('incomes.buyer') || 'Market'}</th>
                                <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 tracking-wider uppercase">{t('profile.location') || 'State'}</th>
                                <th className="px-5 py-3 text-center text-xs font-semibold text-emerald-700 tracking-wider uppercase bg-emerald-50/50">Avg / Kg (₹)</th>
                                <th className="px-5 py-3 text-right text-xs font-semibold text-gray-500 tracking-wider uppercase">Min (₹)</th>
                                <th className="px-5 py-3 text-right text-xs font-semibold text-gray-500 tracking-wider uppercase">Max (₹)</th>
                                <th className="px-5 py-3 text-right text-xs font-semibold text-gray-500 tracking-wider uppercase">Mandi Price (₹)</th>
                                <th className="px-5 py-3 text-right text-xs font-semibold text-gray-500 tracking-wider uppercase">{t('date')}</th>
                                <th className="px-5 py-3 text-center text-xs font-semibold text-emerald-700 tracking-wider uppercase bg-emerald-50/50">{getUnitLabel()}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr>
                                    <td colSpan="9" className="px-5 py-8 text-center text-gray-500">
                                        <div className="flex justify-center items-center gap-2">
                                            <div className="w-5 h-5 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
                                            <span className="text-xs font-medium">{t('loading') || 'Fetching live market prices...'}</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : prices.length === 0 ? (
                                <tr>
                                    <td colSpan="9" className="px-5 py-8 text-center text-xs text-gray-400 font-semibold">
                                        {t('noData') || 'No prices found for the selected criteria.'}
                                    </td>
                                </tr>
                            ) : (
                                prices.slice(0, displayCount).map((item, index) => (
                                    <tr key={index} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="px-5 py-3.5">
                                            <div className="font-semibold text-sm text-gray-900">
                                                {t('cropNames')?.[item.commodity] || item.commodity}
                                            </div>
                                            <div className="text-2xs text-gray-400 font-medium">{item.variety}</div>
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <div className="text-sm text-gray-800 font-medium">{item.market}</div>
                                            <div className="text-2xs text-gray-400">{item.district}</div>
                                        </td>
                                        <td className="px-5 py-3.5 text-xs text-gray-600">
                                            {item.state}
                                        </td>
                                        <td className="px-5 py-3.5 text-center font-bold text-xs text-emerald-600 bg-emerald-50/10">
                                            ₹{((parseFloat(item.modal_price) || 0) / 100).toFixed(2)}
                                        </td>
                                        <td className="px-5 py-3.5 text-right text-xs text-gray-600">
                                            {formatPrice(item.min_price)}
                                        </td>
                                        <td className="px-5 py-3.5 text-right text-xs text-gray-600">
                                            {formatPrice(item.max_price)}
                                        </td>
                                        <td className="px-5 py-3.5 text-right font-semibold text-xs text-emerald-700">
                                            ₹{formatPrice(item.modal_price)}
                                        </td>
                                        <td className="px-5 py-3.5 text-right text-2xs text-gray-400 font-bold uppercase tracking-wider">
                                            {item.arrival_date}
                                        </td>
                                        <td className="px-5 py-3.5 bg-emerald-50/10 text-center text-xs text-emerald-700 font-bold">
                                            ₹{formatPrice(item.modal_price)}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Load More Button */}
            {!loading && prices.length > displayCount && (
                <div className="flex justify-center mt-4">
                    <button
                        onClick={() => setDisplayCount(prev => prev + 200)}
                        className="btn-secondary"
                    >
                        Load More Results (Showing {displayCount} of {prices.length})
                    </button>
                </div>
            )}
        </div>
    );
}

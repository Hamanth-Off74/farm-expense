import { useState, useEffect } from 'react';
import api from '../api';
import { Plus, Trash2, Sprout, Leaf, Calendar, MapPin, X } from 'lucide-react';

const STATUS_CONFIG = {
    active:    { label: 'Active',    cls: 'badge-green',  dot: 'bg-emerald-500' },
    harvested: { label: 'Harvested', cls: 'badge-yellow', dot: 'bg-amber-500'   },
    planning:  { label: 'Planning',  cls: 'badge-blue',   dot: 'bg-blue-500'    },
};

const CROP_ICONS = ['🌾', '🌽', '🍅', '🥬', '🧅', '🥕', '🌶️', '🍆', '🫘', '🌿'];

export default function Crops() {
    const [crops, setCrops] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        name: '', variety: '', plantingDate: '', area: '', areaUnit: 'acres', status: 'active'
    });

    useEffect(() => { fetchCrops(); }, []);

    const fetchCrops = async () => {
        try {
            const res = await api.get('/crops/details/all');
            setCrops(res.data.data || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this crop?')) return;
        try {
            await api.delete(`/crops/${id}`);
            setCrops(crops.filter(c => c._id !== id));
        } catch (err) {
            console.error(err);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const data = { ...formData };
            if (!data.plantingDate) delete data.plantingDate;
            if (!data.area) delete data.area;
            await api.post('/crops', data);
            setShowModal(false);
            fetchCrops();
            setFormData({ name: '', variety: '', plantingDate: '', area: '', areaUnit: 'acres', status: 'active' });
        } catch (err) {
            alert('Error: ' + (err.response?.data?.message || err.message));
        }
    };

    const getCropIcon = (name) => CROP_ICONS[name?.charCodeAt(0) % CROP_ICONS.length] || '🌿';

    return (
        <div className="space-y-6">
            {/* Clean Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-gray-100">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">My Crops</h1>
                    <p className="text-sm text-gray-500 mt-1">Manage and track your planting cycles and status.</p>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="btn-primary"
                >
                    <Plus size={16} />
                    <span>Add Crop</span>
                </button>
            </div>

            {/* Summary Strip */}
            <div className="grid grid-cols-3 gap-4">
                {['active', 'harvested', 'planning'].map(s => {
                    const count = crops.filter(c => c.status === s).length;
                    const cfg = STATUS_CONFIG[s];
                    return (
                        <div key={s} className="card p-4 flex items-center gap-3">
                            <div className={`w-2.5 h-2.5 rounded-full ${cfg.dot}`} />
                            <div>
                                <p className="text-2xs font-bold text-gray-400 uppercase tracking-wide">{cfg.label}</p>
                                <p className="text-xl font-bold text-gray-900">{count}</p>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Crops Grid */}
            {loading ? (
                <div className="flex justify-center py-20">
                    <div className="w-10 h-10 border-2 border-emerald-200 border-t-emerald-600 rounded-full animate-spin" />
                </div>
            ) : crops.length === 0 ? (
                <div className="card p-12 text-center border-dashed border-2 border-gray-200">
                    <div className="text-4xl mb-3">🌱</div>
                    <h3 className="text-sm font-bold text-gray-800">No crops added yet</h3>
                    <p className="text-xs text-gray-400 mt-1">Click "Add Crop" to start tracking your planting cycles.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {crops.map((crop) => {
                        const cfg = STATUS_CONFIG[crop.status] || STATUS_CONFIG.planning;
                        return (
                            <div
                                key={crop._id}
                                className="card p-5 group relative hover:shadow-md transition-shadow"
                            >
                                <button
                                    onClick={() => handleDelete(crop._id)}
                                    className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity w-7 h-7 rounded-lg bg-red-50 flex items-center justify-center text-red-400 hover:bg-red-100 hover:text-red-600"
                                >
                                    <Trash2 size={14} />
                                </button>

                                <div className="flex items-center gap-3 mb-4">
                                    <div className="w-11 h-11 rounded-lg bg-gray-50 flex items-center justify-center text-2xl border border-gray-100 flex-shrink-0">
                                        {getCropIcon(crop.name)}
                                    </div>
                                    <div className="min-w-0">
                                        <h3 className="font-semibold text-gray-900 text-sm truncate">{crop.name}</h3>
                                        <p className="text-xs text-gray-400 truncate">{crop.variety || 'No variety'}</p>
                                    </div>
                                </div>

                                <div className="space-y-2 border-t border-gray-50 pt-3">
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="flex items-center gap-1.5 text-gray-400 font-medium"><Leaf size={12} />Status</span>
                                        <span className={`badge ${cfg.cls} capitalize`}>{cfg.label}</span>
                                    </div>
                                    {crop.area && (
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="flex items-center gap-1.5 text-gray-400 font-medium"><MapPin size={12} />Area</span>
                                            <span className="font-semibold text-gray-700">{crop.area} {crop.areaUnit}</span>
                                        </div>
                                    )}
                                    {crop.plantingDate && (
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="flex items-center gap-1.5 text-gray-400 font-medium"><Calendar size={12} />Planted</span>
                                            <span className="font-semibold text-gray-700">{new Date(crop.plantingDate).toLocaleDateString()}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-2xl shadow-modal w-full max-w-md p-6 border border-gray-100">
                        <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-5">
                            <h2 className="text-base font-bold text-gray-900">Add New Crop</h2>
                            <button onClick={() => setShowModal(false)} className="p-1 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600">
                                <X size={16} />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Crop Name</label>
                                <input className="form-input" placeholder="e.g. Wheat" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Variety</label>
                                <input className="form-input" placeholder="e.g. Sharbati" value={formData.variety} onChange={e => setFormData({ ...formData, variety: e.target.value })} />
                            </div>
                            <div className="grid grid-cols-3 gap-3">
                                <div className="col-span-2">
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Area</label>
                                    <input type="number" className="form-input" placeholder="Area" value={formData.area} onChange={e => setFormData({ ...formData, area: e.target.value })} />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Unit</label>
                                    <select className="form-input" value={formData.areaUnit} onChange={e => setFormData({ ...formData, areaUnit: e.target.value })}>
                                        <option value="acres">Acres</option>
                                        <option value="hectares">Hectares</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Planting Date</label>
                                <input type="date" className="form-input" value={formData.plantingDate} onChange={e => setFormData({ ...formData, plantingDate: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Status</label>
                                <select className="form-input" value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value })}>
                                    <option value="planning">Planning</option>
                                    <option value="active">Active</option>
                                    <option value="harvested">Harvested</option>
                                </select>
                            </div>
                            <div className="flex gap-3 pt-3">
                                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
                                <button type="submit" className="btn-primary flex-1 justify-center">Save Crop</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

import { useState, useEffect } from 'react';
import api from '../api';
import { Plus, Edit2, Trash2, Sprout } from 'lucide-react';

export default function Crops() {
    const [crops, setCrops] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        variety: '',
        plantingDate: '',
        area: '',
        areaUnit: 'acres',
        status: 'active'
    });

    useEffect(() => {
        fetchCrops();
    }, []);

    const fetchCrops = async () => {
        try {
            const res = await api.get('/crops');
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
            setCrops(crops.filter(crop => crop._id !== id));
        } catch (err) {
            console.error(err);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/crops', formData);
            setShowModal(false);
            fetchCrops();
            setFormData({ name: '', variety: '', plantingDate: '', area: '', areaUnit: 'acres', status: 'active' });
        } catch (err) {
            console.error(err);
            alert('Error adding crop');
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-prime to-sec bg-clip-text text-transparent">
                        My Crops
                    </h1>
                    <p className="text-gray-500">Manage your planting cycles</p>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="flex items-center space-x-2 bg-gradient-to-r from-prime to-sec text-white px-6 py-2 rounded-xl shadow-lg hover:shadow-xl transition-all"
                >
                    <Plus size={20} />
                    <span>Add Crop</span>
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {crops.map((crop) => (
                    <div key={crop._id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => handleDelete(crop._id)} className="text-red-400 hover:text-red-600">
                                <Trash2 size={18} />
                            </button>
                        </div>

                        <div className="flex items-center space-x-4 mb-4">
                            <div className="p-3 bg-green-50 text-green-600 rounded-xl">
                                <Sprout size={24} />
                            </div>
                            <div>
                                <h3 className="font-bold text-lg text-gray-900">{crop.name}</h3>
                                <p className="text-sm text-gray-500">{crop.variety}</p>
                            </div>
                        </div>

                        <div className="space-y-2 text-sm text-gray-600">
                            <div className="flex justify-between">
                                <span>Status:</span>
                                <span className={`font-semibold capitalize ${crop.status === 'active' ? 'text-green-600' :
                                        crop.status === 'harvested' ? 'text-amber-600' : 'text-gray-600'
                                    }`}>{crop.status}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Area:</span>
                                <span className="font-medium">{crop.area} {crop.areaUnit}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Planted:</span>
                                <span className="font-medium">{new Date(crop.plantingDate).toLocaleDateString()}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
                        <h2 className="text-2xl font-bold mb-6">Add New Crop</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <input
                                placeholder="Crop Name (e.g. Wheat)"
                                className="w-full px-4 py-2 border rounded-lg"
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                required
                            />
                            <input
                                placeholder="Variety"
                                className="w-full px-4 py-2 border rounded-lg"
                                value={formData.variety}
                                onChange={e => setFormData({ ...formData, variety: e.target.value })}
                            />
                            <div className="flex space-x-2">
                                <input
                                    type="number"
                                    placeholder="Area"
                                    className="w-full px-4 py-2 border rounded-lg"
                                    value={formData.area}
                                    onChange={e => setFormData({ ...formData, area: e.target.value })}
                                />
                                <select
                                    className="px-4 py-2 border rounded-lg"
                                    value={formData.areaUnit}
                                    onChange={e => setFormData({ ...formData, areaUnit: e.target.value })}
                                >
                                    <option value="acres">Acres</option>
                                    <option value="hectares">Hectares</option>
                                </select>
                            </div>
                            <input
                                type="date"
                                className="w-full px-4 py-2 border rounded-lg"
                                value={formData.plantingDate}
                                onChange={e => setFormData({ ...formData, plantingDate: e.target.value })}
                            />
                            <select
                                className="w-full px-4 py-2 border rounded-lg"
                                value={formData.status}
                                onChange={e => setFormData({ ...formData, status: e.target.value })}
                            >
                                <option value="planning">Planning</option>
                                <option value="active">Active</option>
                                <option value="harvested">Harvested</option>
                            </select>

                            <button className="w-full bg-prime text-white py-3 rounded-xl mt-4">Save Crop</button>
                            <button type="button" onClick={() => setShowModal(false)} className="w-full text-gray-500 py-2">Cancel</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

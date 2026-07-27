import { useState, useEffect } from 'react';
import { useUser } from '@clerk/clerk-react';
import api from '../api';
import { User, Mail, Phone, MapPin, Sprout, Save, ShieldCheck } from 'lucide-react';

export default function Profile() {
    const { user: clerkUser } = useUser();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        farmName: '',
        location: '',
    });

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const res = await api.get('/auth/me');
                if (res.data.success) {
                    const u = res.data.user;
                    setUser(u);
                    setFormData({
                        name: u.name || clerkUser?.fullName || '',
                        phone: u.phone || '',
                        farmName: u.farmName || '',
                        location: u.location || '',
                    });
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchUser();
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMessage({ type: '', text: '' });
        try {
            const res = await api.put('/auth/update', formData);
            if (res.data.success) {
                setUser(res.data.user);
                setMessage({ type: 'success', text: 'Profile updated successfully!' });
            }
        } catch (err) {
            setMessage({ type: 'error', text: err.response?.data?.message || 'Update failed' });
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="text-center py-20 text-gray-500">Loading profile...</div>;

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            {/* Clean Page Header */}
            <div className="pb-4 border-b border-gray-100">
                <h1 className="text-2xl font-bold text-gray-900">Account Settings</h1>
                <p className="text-sm text-gray-500 mt-1">Manage your personal details and farm settings.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Profile Summary Card */}
                <div className="lg:col-span-1">
                    <div className="card p-6 bg-white text-center flex flex-col items-center">
                        <div className="w-20 h-20 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-full mb-4 flex items-center justify-center text-2xl font-bold">
                            {(clerkUser?.firstName?.[0] || clerkUser?.primaryEmailAddress?.emailAddress?.[0] || user?.name?.[0] || 'F').toUpperCase()}
                        </div>
                        <h2 className="text-sm font-bold text-gray-900">{clerkUser?.fullName || user?.name || 'Farmer'}</h2>
                        <p className="text-xs text-gray-400 font-medium mb-4">{clerkUser?.primaryEmailAddress?.emailAddress || user?.email || 'No email'}</p>
                        <div className="flex items-center space-x-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 border border-emerald-100 py-1 px-3 rounded-md">
                            <ShieldCheck size={12} />
                            <span>Verified Profile</span>
                        </div>
                    </div>
                </div>

                {/* Edit Form */}
                <div className="lg:col-span-2">
                    <div className="card p-6 bg-white">
                        {message.text && (
                            <div className={`mb-5 p-3 rounded-lg text-xs font-semibold ${message.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                                {message.text}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-2xs font-bold text-gray-400 uppercase tracking-wide flex items-center gap-1.5">
                                        <User size={13} className="text-gray-400" /> Full Name
                                    </label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        className="form-input"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-2xs font-bold text-gray-400 uppercase tracking-wide flex items-center gap-1.5">
                                        <Phone size={13} className="text-gray-400" /> Phone Number
                                    </label>
                                    <input
                                        type="text"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        className="form-input"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-2xs font-bold text-gray-400 uppercase tracking-wide flex items-center gap-1.5">
                                        <Sprout size={13} className="text-gray-400" /> Farm Name
                                    </label>
                                    <input
                                        type="text"
                                        name="farmName"
                                        value={formData.farmName}
                                        onChange={handleChange}
                                        className="form-input"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-2xs font-bold text-gray-400 uppercase tracking-wide flex items-center gap-1.5">
                                        <MapPin size={13} className="text-gray-400" /> Location
                                    </label>
                                    <input
                                        type="text"
                                        name="location"
                                        value={formData.location}
                                        onChange={handleChange}
                                        className="form-input"
                                    />
                                </div>
                            </div>

                            <div className="pt-4 border-t border-gray-100 flex justify-end">
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="btn-primary"
                                >
                                    {saving ? (
                                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                    ) : (
                                        <>
                                            <Save size={14} />
                                            <span>Save Settings</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}

import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { User, Mail, Lock, Phone, MapPin, Sprout, ArrowRight } from 'lucide-react';
import api from '../api';

export default function Register({ onLogin }) {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        phone: '',
        farmName: '',
        location: '',
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await api.post('/auth/register', formData);
            if (response.data.success) {
                onLogin(response.data.token);
                navigate('/');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-50 px-4 py-8">
            <div className="w-full max-w-lg bg-white p-8 rounded-2xl shadow-xl transform transition-transform duration-300 hover:scale-[1.01]">
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold bg-gradient-to-r from-prime to-sec bg-clip-text text-transparent">
                        Create Account
                    </h2>
                    <p className="text-gray-500 mt-2">Join thousands of farmers managing expenses better</p>
                </div>

                {error && (
                    <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-lg">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="relative group">
                            <User className="absolute left-3 top-3.5 h-5 w-5 text-gray-400 group-focus-within:text-prime transition-colors" />
                            <input
                                type="text"
                                name="name"
                                placeholder="Full Name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                                className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-prime focus:ring-2 focus:ring-prime/20 outline-none transition-all"
                            />
                        </div>

                        <div className="relative group">
                            <Phone className="absolute left-3 top-3.5 h-5 w-5 text-gray-400 group-focus-within:text-prime transition-colors" />
                            <input
                                type="text"
                                name="phone"
                                placeholder="Phone Number"
                                value={formData.phone}
                                onChange={handleChange}
                                required
                                className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-prime focus:ring-2 focus:ring-prime/20 outline-none transition-all"
                            />
                        </div>
                    </div>

                    <div className="relative group">
                        <Mail className="absolute left-3 top-3.5 h-5 w-5 text-gray-400 group-focus-within:text-prime transition-colors" />
                        <input
                            type="email"
                            name="email"
                            placeholder="Email Address"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-prime focus:ring-2 focus:ring-prime/20 outline-none transition-all"
                        />
                    </div>

                    <div className="relative group">
                        <Lock className="absolute left-3 top-3.5 h-5 w-5 text-gray-400 group-focus-within:text-prime transition-colors" />
                        <input
                            type="password"
                            name="password"
                            placeholder="Password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                            className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-prime focus:ring-2 focus:ring-prime/20 outline-none transition-all"
                        />
                    </div>

                    <div className="relative group">
                        <Sprout className="absolute left-3 top-3.5 h-5 w-5 text-gray-400 group-focus-within:text-prime transition-colors" />
                        <input
                            type="text"
                            name="farmName"
                            placeholder="Farm Name"
                            value={formData.farmName}
                            onChange={handleChange}
                            required
                            className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-prime focus:ring-2 focus:ring-prime/20 outline-none transition-all"
                        />
                    </div>

                    <div className="relative group">
                        <MapPin className="absolute left-3 top-3.5 h-5 w-5 text-gray-400 group-focus-within:text-prime transition-colors" />
                        <input
                            type="text"
                            name="location"
                            placeholder="Location"
                            value={formData.location}
                            onChange={handleChange}
                            required
                            className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-prime focus:ring-2 focus:ring-prime/20 outline-none transition-all"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full mt-6 bg-gradient-to-r from-prime to-sec text-white py-3 rounded-xl font-semibold shadow-lg shadow-prime/30 hover:shadow-xl hover:shadow-prime/40 transform transition-transform active:scale-95 flex items-center justify-center gap-2"
                    >
                        {loading ? (
                            <span className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" />
                        ) : (
                            <>
                                <span>Create Account</span>
                                <ArrowRight size={20} />
                            </>
                        )}
                    </button>
                </form>

                <p className="mt-8 text-center text-gray-600">
                    Already have an account?{' '}
                    <Link to="/login" className="font-semibold text-prime hover:text-sec transition-colors">
                        Sign In
                    </Link>
                </p>
            </div>
        </div>
    );
}

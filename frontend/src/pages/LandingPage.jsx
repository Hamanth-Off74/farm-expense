import { Link } from 'react-router-dom';
import { Coins, ArrowRight, ShieldCheck, PhoneCall, LineChart } from 'lucide-react';

export default function LandingPage() {
    return (
        <div className="min-h-screen bg-gray-50 flex flex-col justify-between">
            {/* Header */}
            <header className="max-w-6xl mx-auto w-full px-4 h-16 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center shadow-sm">
                        <Coins size={16} className="text-white" />
                    </div>
                    <span className="font-bold text-gray-950 text-sm tracking-tight">Farm Expense</span>
                </div>
                <div className="flex items-center gap-4">
                    <Link to="/login" className="text-xs font-semibold text-gray-600 hover:text-gray-900">
                        Sign In
                    </Link>
                    <Link to="/register" className="btn-primary py-1.5 px-3.5 text-xs">
                        Get Started
                    </Link>
                </div>
            </header>

            {/* Hero */}
            <main className="max-w-4xl mx-auto w-full px-4 py-16 flex flex-col items-center text-center space-y-8 flex-1 justify-center">
                <div className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-xs font-semibold border border-emerald-100/50">
                    <ShieldCheck size={14} /> Smart Farm Expense Management
                </div>
                <h1 className="text-4xl md:text-5xl font-black text-gray-950 leading-tight max-w-2xl">
                    Take control of your <span className="text-emerald-600">agricultural finances</span>
                </h1>
                <p className="text-sm md:text-base text-gray-500 max-w-lg leading-relaxed">
                    Track daily expenses, manage incomes, view Mandi prices, and receive timely SMS reminders for your farm tasks.
                </p>
                <div className="flex flex-col sm:flex-row items-center gap-3 w-full justify-center">
                    <Link to="/register" className="btn-primary w-full sm:w-auto px-6 py-2.5 text-sm flex items-center justify-center gap-2">
                        <span>Create Free Account</span>
                        <ArrowRight size={16} />
                    </Link>
                    <Link to="/login" className="btn-secondary w-full sm:w-auto px-6 py-2.5 text-sm flex items-center justify-center border border-gray-200">
                        Sign In
                    </Link>
                </div>

                {/* Small Feature Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-12 w-full max-w-3xl">
                    <div className="bg-white p-5 rounded-xl border border-gray-100 flex flex-col items-center text-center space-y-2">
                        <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                            <Coins size={20} />
                        </div>
                        <h3 className="font-bold text-gray-900 text-sm">Expense Tracking</h3>
                        <p className="text-xs text-gray-400">Log seed, fertilizer, labor, and machinery costs.</p>
                    </div>
                    <div className="bg-white p-5 rounded-xl border border-gray-100 flex flex-col items-center text-center space-y-2">
                        <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                            <PhoneCall size={20} />
                        </div>
                        <h3 className="font-bold text-gray-900 text-sm">SMS Reminders</h3>
                        <p className="text-xs text-gray-400">Never miss farm work with automatic Twilio alerts.</p>
                    </div>
                    <div className="bg-white p-5 rounded-xl border border-gray-100 flex flex-col items-center text-center space-y-2">
                        <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                            <LineChart size={20} />
                        </div>
                        <h3 className="font-bold text-gray-900 text-sm">Mandi Prices</h3>
                        <p className="text-xs text-gray-400">Get daily market prices for smarter selling.</p>
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer className="h-14 border-t border-gray-100 flex items-center justify-center text-2xs text-gray-400">
                &copy; {new Date().getFullYear()} Farm Expense. All rights reserved.
            </footer>
        </div>
    );
}

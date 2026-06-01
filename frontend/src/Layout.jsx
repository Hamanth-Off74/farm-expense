import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, IndianRupee, TrendingUp, PieChart, ScanLine, Sprout, CheckSquare, LogOut, User as UserIcon, Globe, LineChart } from 'lucide-react';
import api from './api';
import { useLanguage } from './i18n';
import VoiceAssistant from './components/VoiceAssistant';

export default function Layout({ children }) {
    const location = useLocation();
    const [user, setUser] = useState(null);
    const [showLangMenu, setShowLangMenu] = useState(false);
    const { t, language, changeLanguage, languageNames, availableLanguages } = useLanguage();

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const res = await api.get('/auth/me');
                if (res.data.success) {
                    setUser(res.data.user);
                }
            } catch (err) {
                console.error('Failed to fetch user', err);
            }
        };
        fetchUser();
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('token');
        window.location.href = '/login';
    };

    const navItems = [
        { name: t('nav.dashboard'), href: '/', icon: Home },
        { name: t('nav.expenses'), href: '/expenses', icon: IndianRupee },
        { name: t('nav.incomes'), href: '/incomes', icon: TrendingUp },
        { name: t('nav.crops'), href: '/crops', icon: Sprout },
        { name: t('nav.tasks'), href: '/tasks', icon: CheckSquare },
        { name: t('nav.dailyPrices') || 'Daily Prices', href: '/daily-prices', icon: LineChart },
        { name: t('nav.reports'), href: '/reports', icon: PieChart },
        { name: t('nav.profile'), href: '/profile', icon: UserIcon },
    ];

    return (
        <div className="flex h-screen bg-gray-50">
            {/* Sidebar */}
            <aside className="w-64 bg-white shadow-xl hidden md:flex flex-col">
                <div className="h-24 flex flex-col items-center justify-center border-b border-gray-100">
                    <div className="flex items-center space-x-2">
                        <ScanLine className="h-8 w-8 text-prime" />
                        <span className="text-xl font-bold bg-gradient-to-r from-prime to-sec bg-clip-text text-transparent">
                            {t('appName')}
                        </span>
                    </div>
                    {user && (
                        <p className="text-xs text-gray-500 mt-1 font-medium italic">
                            {user.farmName || t('modernFarm')}
                        </p>
                    )}
                </div>

                <nav className="flex-1 px-4 py-6 space-y-2">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = location.pathname === item.href;
                        return (
                            <Link
                                key={item.href}
                                to={item.href}
                                className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${isActive
                                    ? 'bg-gradient-to-r from-prime to-sec text-white shadow-lg shadow-prime/30 transform scale-[1.02]'
                                    : 'text-gray-600 hover:bg-gray-50 hover:text-prime'
                                    }`}
                            >
                                <Icon size={20} />
                                <span className="font-medium">{item.name}</span>
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-4 border-t border-gray-100">
                    {/* Language Switcher */}
                    <div className="mb-4 px-4 relative">
                        <button
                            onClick={() => setShowLangMenu(!showLangMenu)}
                            className="flex items-center space-x-2 text-gray-600 hover:text-prime w-full py-2 transition-colors"
                        >
                            <Globe size={18} />
                            <span className="text-sm font-medium">{languageNames[language]}</span>
                        </button>
                        {showLangMenu && (
                            <div className="absolute bottom-full left-4 mb-2 bg-white border border-gray-200 rounded-lg shadow-lg py-1 min-w-[120px]">
                                {availableLanguages.map((lang) => (
                                    <button
                                        key={lang}
                                        onClick={() => {
                                            changeLanguage(lang);
                                            setShowLangMenu(false);
                                        }}
                                        className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 transition-colors ${language === lang ? 'text-prime font-semibold bg-prime/5' : 'text-gray-700'
                                            }`}
                                    >
                                        {languageNames[lang]}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                    {user && (
                        <div className="mb-4 px-4 flex items-center space-x-3">
                            <div className="w-10 h-10 rounded-full bg-prime/10 flex items-center justify-center text-prime font-bold">
                                {user.name?.[0].toUpperCase()}
                            </div>
                            <div className="truncate">
                                <p className="text-sm font-bold text-gray-800 truncate">{user.name}</p>
                                <p className="text-[10px] text-gray-500 truncate">{user.email}</p>
                            </div>
                        </div>
                    )}
                    <button
                        onClick={handleLogout}
                        className="flex items-center space-x-3 text-red-500 hover:text-red-700 w-full px-4 py-3 transition-colors text-sm font-semibold"
                    >
                        <LogOut size={18} />
                        <span>{t('signOut')}</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto">
                <div className="md:hidden h-16 bg-white shadow-sm flex items-center justify-between px-6">
                    <div className="flex items-center space-x-2 font-bold text-prime">
                        <ScanLine size={24} />
                        <span>{t('appName')}</span>
                    </div>
                    {user && (
                        <Link to="/profile" className="w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center text-sm font-bold">
                            {user.name?.[0].toUpperCase()}
                        </Link>
                    )}
                </div>

                <div className="p-4 md:p-8 max-w-7xl mx-auto">
                    {children}
                </div>
            </main>
            <VoiceAssistant />
        </div>
    );
}

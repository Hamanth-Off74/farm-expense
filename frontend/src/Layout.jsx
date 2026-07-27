import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useClerk, useUser } from '@clerk/clerk-react';
import {
    LayoutDashboard, Wallet, TrendingUp, PieChart,
    Sprout, CheckSquare, LogOut, User as UserIcon,
    Globe, LineChart, Info, ChevronLeft, Menu, X, Coins
} from 'lucide-react';
import api from './api';
import { useLanguage } from './i18n';
import VoiceAssistant from './components/VoiceAssistant';
import { AnimatePresence, motion } from 'framer-motion';

function urlB64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) outputArray[i] = rawData.charCodeAt(i);
    return outputArray;
}

export default function Layout({ children }) {
    const location = useLocation();
    const { signOut } = useClerk();
    const { user: clerkUser } = useUser();
    const { t, language, changeLanguage, languageNames, availableLanguages } = useLanguage();

    const [user, setUser] = useState(null);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [langOpen, setLangOpen] = useState(false);

    const [tasks, setTasks] = useState([]);
    const [triggeredAlarms, setTriggeredAlarms] = useState(new Set());
    const [activeAlarmTask, setActiveAlarmTask] = useState(null);

    useEffect(() => {
        api.get('/auth/me').then(r => { if (r.data.success) setUser(r.data.user); }).catch(() => {});
    }, []);

    useEffect(() => {
        const registerPush = async () => {
            if ('serviceWorker' in navigator && 'PushManager' in window && user) {
                try {
                    const reg = await navigator.serviceWorker.register('/sw.js');
                    const keyRes = await api.get('/auth/vapid-key');
                    if (keyRes.data.success && keyRes.data.publicKey) {
                        const key = urlB64ToUint8Array(keyRes.data.publicKey);
                        let sub = await reg.pushManager.getSubscription();
                        if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
                        await api.post('/auth/subscribe', { subscription: sub });
                    }
                } catch (e) { console.error('Push error', e); }
            }
        };
        registerPush();
    }, [user]);

    useEffect(() => {
        if (!user) return;
        const load = async () => {
            try {
                const r = await api.get('/tasks');
                if (r.data.success) setTasks(r.data.data.filter(t => t.status === 'pending'));
            } catch (e) {}
        };
        load();
        const iv = setInterval(load, 30000);
        return () => clearInterval(iv);
    }, [user]);

    useEffect(() => {
        const iv = setInterval(() => {
            const now = Date.now();
            tasks.forEach(task => {
                const due = new Date(task.dueDate).getTime();
                if (due <= now && now - due < 180000 && !triggeredAlarms.has(task._id)) {
                    setTriggeredAlarms(p => { const s = new Set(p); s.add(task._id); return s; });
                    try {
                        const ctx = new (window.AudioContext || window.webkitAudioContext)();
                        [0, 300].forEach(d => setTimeout(() => {
                            const o = ctx.createOscillator(), g = ctx.createGain();
                            o.connect(g); g.connect(ctx.destination);
                            o.type = 'sine'; o.frequency.value = 880;
                            g.gain.value = 0.4; o.start(); setTimeout(() => o.stop(), 200);
                        }, d));
                    } catch (e) {}
                    if ('Notification' in window && Notification.permission === 'granted') {
                        new Notification('⏰ Farm Task', { body: `Time for: "${task.title}"` });
                    }
                    setActiveAlarmTask(task);
                }
            });
        }, 5000);
        return () => clearInterval(iv);
    }, [tasks, triggeredAlarms]);

    const handleLogout = async () => {
        localStorage.removeItem('token');
        await signOut();
        window.location.href = '/login';
    };

    const navItems = [
        { label: t('nav.dashboard'),                 href: '/',             icon: LayoutDashboard },
        { label: t('nav.expenses'),                  href: '/expenses',     icon: Wallet          },
        { label: t('nav.incomes'),                   href: '/incomes',      icon: TrendingUp      },
        { label: t('nav.crops'),                     href: '/crops',        icon: Sprout          },
        { label: t('nav.tasks'),                     href: '/tasks',        icon: CheckSquare     },
        { label: t('nav.dailyPrices') || 'Prices',   href: '/daily-prices', icon: LineChart       },
        { label: t('nav.reports'),                   href: '/reports',      icon: PieChart        },
        { label: t('nav.profile'),                   href: '/profile',      icon: UserIcon        },
        { label: t('nav.about') || 'About',          href: '/about',        icon: Info            },
    ];

    const SidebarContent = () => (
        <div className="flex flex-col h-full bg-white border-r border-gray-100">
            {/* Brand */}
            <div className="flex items-center gap-2.5 px-5 h-16 border-b border-gray-100 flex-shrink-0">
                <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center flex-shrink-0 shadow-sm">
                    <Coins size={16} className="text-white" />
                </div>
                <span className="font-bold text-gray-950 text-sm tracking-tight">Farm Expense</span>
            </div>

            {/* Nav */}
            <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
                <p className="px-3 mb-2 text-[10px] font-semibold text-gray-400 uppercase tracking-widest">Menu</p>
                {navItems.map(item => {
                    const isActive = location.pathname === item.href;
                    const Icon = item.icon;
                    return (
                        <Link key={item.href} to={item.href} onClick={() => setMobileOpen(false)}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                                isActive
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                            }`}
                        >
                            <Icon size={17} className={isActive ? 'text-emerald-600' : 'text-gray-400'} />
                            {item.label}
                            {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-500" />}
                        </Link>
                    );
                })}
            </nav>

            {/* Bottom */}
            <div className="flex-shrink-0 border-t border-gray-100 p-3 space-y-1">
                {/* Language */}
                <div className="relative">
                    <button onClick={() => setLangOpen(!langOpen)}
                        className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors">
                        <Globe size={17} className="text-gray-400" />
                        {languageNames[language]}
                    </button>
                    <AnimatePresence>
                        {langOpen && (
                            <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }}
                                className="absolute bottom-full left-0 mb-1 w-full bg-white rounded-lg border border-gray-100 shadow-dropdown overflow-hidden z-10">
                                {availableLanguages.map(lang => (
                                    <button key={lang} onClick={() => { changeLanguage(lang); setLangOpen(false); }}
                                        className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${
                                            language === lang ? 'text-emerald-700 font-semibold bg-emerald-50' : 'text-gray-700 hover:bg-gray-50'
                                        }`}>
                                        {languageNames[lang]}
                                    </button>
                                ))}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* User + Logout */}
                {(clerkUser || user) && (
                    <div className="flex items-center gap-3 px-3 py-2">
                        <div className="w-7 h-7 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-xs flex-shrink-0">
                            {(clerkUser?.firstName?.[0] || clerkUser?.primaryEmailAddress?.emailAddress?.[0] || user?.name?.[0] || 'F').toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-gray-800 truncate">{clerkUser?.fullName || user?.name || 'Farmer'}</p>
                            <p className="text-[10px] text-gray-400 truncate">{user?.farmName || 'My Farm'}</p>
                        </div>
                        <button onClick={handleLogout} title="Sign out"
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors">
                            <LogOut size={15} />
                        </button>
                    </div>
                )}
            </div>
        </div>
    );

    return (
        <div className="flex h-screen bg-gray-50">
            {/* Desktop Sidebar */}
            <div className="hidden md:flex w-56 flex-shrink-0 h-full">
                <SidebarContent />
            </div>

            {/* Mobile Sidebar */}
            <AnimatePresence>
                {mobileOpen && (
                    <>
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            className="fixed inset-0 z-40 bg-black/30 md:hidden"
                            onClick={() => setMobileOpen(false)} />
                        <motion.div initial={{ x: -224 }} animate={{ x: 0 }} exit={{ x: -224 }}
                            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                            className="fixed left-0 top-0 bottom-0 z-50 w-56 md:hidden shadow-modal">
                            <SidebarContent />
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* Main */}
            <div className="flex-1 flex flex-col overflow-hidden min-w-0">
                {/* Mobile topbar */}
                <div className="md:hidden flex items-center justify-between px-4 h-14 bg-white border-b border-gray-100 flex-shrink-0">
                    <button onClick={() => setMobileOpen(true)}
                        className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors">
                        <Menu size={20} />
                    </button>
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-md bg-emerald-600 flex items-center justify-center">
                            <Coins size={13} className="text-white" />
                        </div>
                        <span className="font-bold text-gray-950 text-sm">Farm Expense</span>
                    </div>
                    {(clerkUser || user) && (
                        <div className="w-7 h-7 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-xs">
                            {(clerkUser?.firstName?.[0] || clerkUser?.primaryEmailAddress?.emailAddress?.[0] || user?.name?.[0] || 'F').toUpperCase()}
                        </div>
                    )}
                </div>

                {/* Page content */}
                <main className="flex-1 overflow-y-auto">
                    <div className="max-w-6xl mx-auto px-4 md:px-8 py-6">
                        {children}
                    </div>
                </main>
            </div>

            <VoiceAssistant />

            {/* Alarm Modal */}
            <AnimatePresence>
                {activeAlarmTask && (
                    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 p-4">
                        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white rounded-2xl shadow-modal w-full max-w-sm p-6 border border-gray-100">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
                                    <span className="text-xl">⏰</span>
                                </div>
                                <div>
                                    <p className="font-bold text-gray-900">Task Reminder</p>
                                    <p className="text-xs text-gray-400">Farm activity is due now</p>
                                </div>
                            </div>
                            <div className="bg-gray-50 rounded-xl p-4 mb-5 border border-gray-100">
                                <p className="font-semibold text-gray-800">{activeAlarmTask.title}</p>
                                {activeAlarmTask.description && (
                                    <p className="text-sm text-gray-500 mt-1">{activeAlarmTask.description}</p>
                                )}
                            </div>
                            <div className="flex gap-3">
                                <button onClick={() => setActiveAlarmTask(null)} className="btn-secondary flex-1 justify-center">Dismiss</button>
                                <button onClick={async () => {
                                    try { await api.put(`/tasks/${activeAlarmTask._id}`, { status: 'completed' });
                                          setTasks(p => p.filter(t => t._id !== activeAlarmTask._id)); } catch (e) {}
                                    setActiveAlarmTask(null);
                                }} className="btn-primary flex-1 justify-center">✓ Mark Done</button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}

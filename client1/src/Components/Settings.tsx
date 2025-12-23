import React, { useState, useEffect } from 'react';
import {
    Moon, Sun, Bell, Globe, Shield,
    Type, Smartphone, Mail, Eye,
    ChevronRight, Save, LogOut
} from 'lucide-react';
import Swal from 'sweetalert2';

import { useTheme } from '../Contexts/ThemeContext.tsx';

export default function Settings() {
    const { theme, toggleTheme, language, setLanguage, t } = useTheme();
    const [notifications, setNotifications] = useState({
        email: localStorage.getItem('notif_email') === 'true',
        push: localStorage.getItem('notif_push') !== 'false'
    });
    const [fontSize, setFontSize] = useState(localStorage.getItem('fontSize') || 'normal');

    // Theme effect is now handled in Context

    // Apply font size
    useEffect(() => {
        const root = window.document.documentElement;
        if (fontSize === 'large') {
            root.classList.add('text-lg');
        } else {
            root.classList.remove('text-lg');
        }
        localStorage.setItem('fontSize', fontSize);
    }, [fontSize]);

    const handleThemeToggle = (newTheme: 'light' | 'dark') => {
        toggleTheme(newTheme);
    };

    const handleNotifToggle = (type: 'email' | 'push') => {
        const newVal = !notifications[type];
        setNotifications(prev => ({ ...prev, [type]: newVal }));
        localStorage.setItem(`notif_${type}`, String(newVal));
    };

    const handleLanguageChange = (lang: any) => {
        setLanguage(lang);
    };

    const handleSave = () => {
        Swal.fire({
            icon: 'success',
            title: 'Paramètres enregistrés',
            showConfirmButton: false,
            timer: 1500
        });
    };

    return (
        <div className="max-w-4xl mx-auto p-6 animate-fade-in dark:text-gray-100">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2">
                {t.settings}
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mb-8">{t.welcome}</p>

            <div className="grid gap-6">

                {/* APPARENCE */}
                <section className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 dark:border-slate-700">
                        <h2 className="text-lg font-semibold flex items-center gap-2 text-gray-900 dark:text-white">
                            <Eye className="w-5 h-5 text-blue-500" /> {t.appearance}
                        </h2>
                    </div>
                    <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                        <button
                            onClick={() => handleThemeToggle('light')}
                            className={`p-4 rounded-xl border-2 flex flex-col items-center gap-3 transition-all ${theme === 'light' ? 'border-blue-500 bg-blue-50 dark:bg-slate-700' : 'border-gray-200 dark:border-slate-600 hover:border-blue-300'}`}
                        >
                            <Sun className={`w-8 h-8 ${theme === 'light' ? 'text-blue-600' : 'text-gray-400'}`} />
                            <span className="font-medium text-sm">{t.light}</span>
                        </button>
                        <button
                            onClick={() => handleThemeToggle('dark')}
                            className={`p-4 rounded-xl border-2 flex flex-col items-center gap-3 transition-all ${theme === 'dark' ? 'border-blue-500 bg-slate-700' : 'border-gray-200 dark:border-slate-600 hover:border-blue-300'}`}
                        >
                            <Moon className={`w-8 h-8 ${theme === 'dark' ? 'text-blue-400' : 'text-gray-400'}`} />
                            <span className="font-medium text-sm">{t.dark}</span>
                        </button>
                        <button
                            onClick={() => { }} // Placeholder logic
                            className="p-4 rounded-xl border-2 border-gray-200 dark:border-slate-600 flex flex-col items-center gap-3 opacity-60 cursor-not-allowed"
                            title="Bientôt disponible"
                        >
                            <Smartphone className="w-8 h-8 text-gray-400" />
                            <span className="font-medium text-sm">{t.system}</span>
                        </button>
                    </div>
                </section>

                {/* NOTIFICATIONS */}
                <section className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 dark:border-slate-700">
                        <h2 className="text-lg font-semibold flex items-center gap-2 text-gray-900 dark:text-white">
                            <Bell className="w-5 h-5 text-red-500" /> {t.notifications}
                        </h2>
                    </div>
                    <div className="divide-y divide-gray-100 dark:divide-slate-700">
                        <div className="p-6 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors">
                            <div className="flex gap-4">
                                <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg h-fit">
                                    <Mail className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                                </div>
                                <div>
                                    <p className="font-medium text-gray-900 dark:text-white">{t.emailNotif}</p>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">Recevoir des mises à jour par email</p>
                                </div>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" checked={notifications.email} onChange={() => handleNotifToggle('email')} className="sr-only peer" />
                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                            </label>
                        </div>
                        <div className="p-6 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors">
                            <div className="flex gap-4">
                                <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg h-fit">
                                    <Smartphone className="w-5 h-5 text-green-600 dark:text-green-400" />
                                </div>
                                <div>
                                    <p className="font-medium text-gray-900 dark:text-white">{t.pushNotif}</p>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">Recevoir des alertes sur cet appareil</p>
                                </div>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" checked={notifications.push} onChange={() => handleNotifToggle('push')} className="sr-only peer" />
                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                            </label>
                        </div>
                    </div>
                </section>

                {/* LANGUE & ACCESSIBILITÉ */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <section className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 p-6">
                        <div className="flex items-center gap-2 mb-6">
                            <Globe className="w-5 h-5 text-orange-500" />
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{t.language}</h2>
                        </div>
                        <div className="grid gap-3">
                            {['fr', 'en', 'ar'].map(lang => (
                                <button
                                    key={lang}
                                    onClick={() => handleLanguageChange(lang)}
                                    className={`w-full flex items-center justify-between p-3 rounded-lg border transition-all ${language === lang
                                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400'
                                        : 'border-gray-200 dark:border-slate-600 hover:border-blue-300'}`}
                                >
                                    <span className="font-medium">
                                        {lang === 'fr' ? 'Français' : lang === 'en' ? 'English' : 'العربية'}
                                    </span>
                                    {language === lang && <div className="w-2 h-2 rounded-full bg-blue-500"></div>}
                                </button>
                            ))}
                        </div>
                    </section>

                    <section className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 p-6">
                        <div className="flex items-center gap-2 mb-6">
                            <Type className="w-5 h-5 text-indigo-500" />
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{t.accessibility}</h2>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Taille du texte</label>
                                <div className="flex bg-gray-100 dark:bg-slate-900 rounded-lg p-1">
                                    <button
                                        onClick={() => setFontSize('normal')}
                                        className={`flex-1 py-1.5 text-sm rounded-md transition-all ${fontSize === 'normal' ? 'bg-white dark:bg-slate-700 shadow text-gray-900 dark:text-white' : 'text-gray-500'}`}
                                    >
                                        Aa Normal
                                    </button>
                                    <button
                                        onClick={() => setFontSize('large')}
                                        className={`flex-1 py-1.5 text-sm rounded-md transition-all ${fontSize === 'large' ? 'bg-white dark:bg-slate-700 shadow text-gray-900 dark:text-white' : 'text-gray-500'}`}
                                    >
                                        Aa Grand
                                    </button>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>

                {/* SÉCURITÉ */}
                <section className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 dark:border-slate-700">
                        <h2 className="text-lg font-semibold flex items-center gap-2 text-gray-900 dark:text-white">
                            <Shield className="w-5 h-5 text-green-500" /> {t.security}
                        </h2>
                    </div>
                    <div className="p-6">
                        <button className="w-full flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-700/50 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-xl transition-colors group">
                            <div className="text-left">
                                <p className="font-medium text-gray-900 dark:text-white">{t.changePassword}</p>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Dernière modification il y a 3 mois</p>
                            </div>
                            <ChevronRight className="w-5 h-5 text-gray-400 group-hover:translate-x-1 transition-transform" />
                        </button>
                    </div>
                </section>

                <div className="flex justify-end pt-4">
                    <button
                        onClick={handleSave}
                        className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-all shadow-lg hover:shadow-blue-500/30"
                    >
                        <Save className="w-5 h-5" />
                        {t.save}
                    </button>
                </div>

            </div>
        </div>
    );
}

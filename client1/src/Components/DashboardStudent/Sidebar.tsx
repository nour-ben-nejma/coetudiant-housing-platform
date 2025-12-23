import React from 'react';
import { Home, Heart, MessageSquare, LogOut, Menu, X, Settings, Search, Bell, User, ChevronLeft, ChevronRight, Sparkles, Calendar } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { useTheme } from '../../Contexts/ThemeContext.tsx';

interface SidebarProps {
    isCollapsed: boolean;
    onToggle: () => void;
}

export default function Sidebar({ isCollapsed, onToggle }: SidebarProps) {


    const [isMobileOpen, setIsMobileOpen] = React.useState(false);
    const [unreadCount, setUnreadCount] = React.useState(0);
    const navigate = useNavigate();
    const location = useLocation();
    const { t } = useTheme();

    React.useEffect(() => {
        const fetchUnread = async () => {
            try {
                const token = localStorage.getItem('token');
                if (!token) return;
                const res = await axios.get('http://localhost:3500/api/notifications/unread-count', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (res.data.success) setUnreadCount(res.data.count);
            } catch (err) {
                console.error("Erreur unread count", err);
            }
        };
        fetchUnread();
        const interval = setInterval(fetchUnread, 60000);
        return () => clearInterval(interval);
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/');
    };

    const menuItems = [
        { title: t.dashboard, icon: Home, path: '/student/dashboard' },
        { title: t.search, icon: Search, path: '/student/search' },
        { title: t.favorites, icon: Heart, path: '/student/favoris' },
        { title: t.visits, icon: Calendar, path: '/student/visites' },
        { title: t.messages, icon: MessageSquare, path: '/student/messages' },
        { title: t.notifications, icon: Bell, path: '/student/notifications' },
        { title: t.profile, icon: User, path: '/student/profile' },
        { title: t.settings, icon: Settings, path: '/student/settings' },
    ];

    return (
        <>
            {/* Mobile Toggle */}
            <button
                onClick={() => setIsMobileOpen(!isMobileOpen)}
                className="fixed top-4 left-4 z-50 p-2.5 bg-white/80 backdrop-blur-md rounded-xl shadow-lg border border-gray-100 md:hidden hover:bg-white transition-all"
            >
                {isMobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            {/* Sidebar Container */}
            <aside
                className={`fixed inset-y-0 left-0 z-40 bg-white/80 dark:bg-slate-900/90 backdrop-blur-xl border-r border-gray-200/50 dark:border-slate-700/50 transition-all duration-300 ease-in-out shadow-xl
                    ${isMobileOpen ? 'translate-x-0 w-64' : '-translate-x-full md:translate-x-0'} 
                    ${isCollapsed ? 'md:w-20' : 'md:w-64'}
                `}
            >
                <div className="flex flex-col h-full relative">
                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-b from-blue-50/50 via-transparent to-indigo-50/30 pointer-events-none"></div>

                    {/* Header / Logo */}
                    <div className="relative h-20 flex items-center justify-between px-4 border-b border-gray-200/50">
                        <div className={`flex items-center gap-3 ${isCollapsed ? 'justify-center w-full' : ''}`}>
                            <div className="w-11 h-11 flex-shrink-0 bg-gradient-to-br from-blue-600 via-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/30 relative overflow-hidden group">
                                <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                <Home className="w-6 h-6 text-white relative z-10" />
                            </div>
                            {!isCollapsed && (
                                <div className="flex flex-col">
                                    <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent whitespace-nowrap">
                                        CoEtudiant
                                    </span>
                                    <span className="text-xs text-gray-500 font-medium">Student Portal</span>
                                </div>
                            )}
                        </div>

                        {/* Desktop Collapse Button */}
                        {!isMobileOpen && (
                            <button
                                onClick={onToggle}
                                className={`hidden md:flex p-2 rounded-xl hover:bg-white/60 text-gray-400 hover:text-gray-700 transition-all backdrop-blur-sm ${isCollapsed ? 'absolute -right-3 top-24 bg-white/90 shadow-lg border border-gray-200/50' : ''}`}
                            >
                                {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
                            </button>
                        )}
                    </div>

                    {/* Navigation */}
                    <nav className="relative flex-1 py-6 px-3 space-y-1.5 overflow-y-auto custom-scrollbar">
                        {menuItems.map((item, index) => {
                            const Icon = item.icon;
                            const isActive = location.pathname === item.path;

                            return (
                                <button
                                    key={index}
                                    onClick={() => navigate(item.path)}
                                    title={isCollapsed ? item.title : ''}
                                    className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-300 group relative overflow-hidden
                                        ${isActive
                                            ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/30'
                                            : 'text-gray-600 hover:bg-white/60 hover:text-gray-900 hover:shadow-md'
                                        }
                                        ${isCollapsed ? 'justify-center' : ''}
                                    `}
                                >
                                    {/* Hover gradient effect */}
                                    {!isActive && (
                                        <div className="absolute inset-0 bg-gradient-to-r from-blue-50 to-indigo-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                    )}

                                    <Icon className={`w-5 h-5 flex-shrink-0 transition-all duration-300 relative z-10 ${isActive ? 'text-white scale-110' : 'text-gray-500 group-hover:text-blue-600 group-hover:scale-110'
                                        }`} />
                                    {item.title === 'Notifications' && unreadCount > 0 && (
                                        <div className="absolute top-2 right-2 md:top-3 md:right-3 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full border-2 border-white min-w-[18px] text-center z-20">
                                            {unreadCount}
                                        </div>
                                    )}

                                    {!isCollapsed && (
                                        <span className="font-semibold whitespace-nowrap overflow-hidden text-sm relative z-10">{item.title}</span>
                                    )}

                                    {isActive && !isCollapsed && (
                                        <Sparkles className="absolute right-4 w-4 h-4 text-white/70 animate-pulse" />
                                    )}
                                </button>
                            );
                        })}
                    </nav>

                    {/* Footer / Logout */}
                    <div className="relative p-4 border-t border-gray-200/50">
                        <button
                            onClick={handleLogout}
                            title="Déconnexion"
                            className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-red-600 hover:bg-red-50 hover:shadow-md transition-all duration-300 group relative overflow-hidden
                                ${isCollapsed ? 'justify-center' : ''}
                            `}
                        >
                            <div className="absolute inset-0 bg-gradient-to-r from-red-50 to-pink-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                            <LogOut className="w-5 h-5 flex-shrink-0 relative z-10 group-hover:scale-110 transition-transform" />
                            {!isCollapsed && <span className="font-semibold text-sm relative z-10">{t.logout}</span>}
                        </button>
                    </div>
                </div>
            </aside>

            <style>{`
                .custom-scrollbar {
                    scrollbar-width: thin;
                    scrollbar-color: rgba(148, 163, 184, 0.3) transparent;
                }
                .custom-scrollbar::-webkit-scrollbar {
                    width: 6px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: linear-gradient(to bottom, rgba(59, 130, 246, 0.3), rgba(99, 102, 241, 0.3));
                    border-radius: 20px;
                    border: 2px solid transparent;
                    background-clip: content-box;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: linear-gradient(to bottom, rgba(59, 130, 246, 0.5), rgba(99, 102, 241, 0.5));
                }
            `}</style>
        </>
    );
}

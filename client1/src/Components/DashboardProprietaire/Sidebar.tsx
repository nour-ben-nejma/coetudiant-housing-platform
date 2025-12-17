import React from 'react';
import {
  Home,
  PlusCircle,
  Settings,
  LogOut,
  MessageSquare,
  ChevronRight,
  ChevronLeft,
  Bell,
  User,
  Shield,
  HelpCircle,
  Building
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
  user: {
    name: string;
    role: string;
    email: string;
  } | null;
}

export default function Sidebar({ isCollapsed, onToggle, user }: SidebarProps) {
  const location = useLocation();

  const menuItems = [
    { icon: Home, label: 'Tableau de bord', path: '/dashboard', active: location.pathname === '/dashboard' },
    { icon: PlusCircle, label: 'Ajouter un bien', path: '/add-house', active: location.pathname === '/add-house' },
    { icon: Building, label: 'Mes biens', path: '/my-properties', active: location.pathname === '/my-properties' },
    { icon: MessageSquare, label: 'Demandes de visite', path: '/visits', active: location.pathname === '/visits' },
    { icon: Bell, label: 'Notifications', path: '/notifications', active: location.pathname === '/notifications' },
    { icon: User, label: 'Profil', path: '/profile', active: location.pathname === '/profile' },
    { icon: Settings, label: 'Paramètres', path: '/settings', active: location.pathname === '/settings' },
  ];

  const supportItems = [
    { icon: HelpCircle, label: 'Aide', path: '/help' },
    { icon: Shield, label: 'Sécurité', path: '/security' },
  ];

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/auth';
  };

  const getUserInitials = () => {
    if (!user?.name) return 'U';
    return user.name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <div className={`fixed left-0 top-0 h-screen bg-white border-r border-gray-200 transition-all duration-300 z-50 ${isCollapsed ? 'w-16' : 'w-64'}`}>
      
      {/* Header avec Logo et Toggle */}
      <div className="p-4 border-b border-gray-200">
        <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
          
          {/* Logo quand ouvert */}
          {!isCollapsed && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <Building className="w-4 h-4 text-white" />
              </div>
              <div>
                <span className="font-semibold text-gray-900 text-sm">Propriétaire</span>
                <span className="text-xs text-gray-500 block">Dashboard</span>
              </div>
            </div>
          )}
          
          {/* Logo seule quand collapsed */}
          {isCollapsed && (
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Building className="w-4 h-4 text-white" />
            </div>
          )}

          {/* Toggle Button - seulement visible quand ouvert */}
          {!isCollapsed && (
            <button
              onClick={onToggle}
              className="w-7 h-7 rounded border border-gray-300 bg-white hover:bg-gray-50 flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5 text-gray-600" />
            </button>
          )}
        </div>
      </div>

      {/* User Info - Version collapsed (juste les initiales) */}
      {isCollapsed && user && (
        <div className="p-4 border-b border-gray-200 flex justify-center">
          <div 
            className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-700 font-semibold cursor-pointer"
            title={`${user.name}\n${user.email}\n${user.role}`}
          >
            {getUserInitials()}
          </div>
        </div>
      )}

      {/* User Info - Version ouverte */}
      {!isCollapsed && user && (
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-700 font-semibold">
              {getUserInitials()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-gray-900 text-sm truncate">{user.name}</p>
              <p className="text-xs text-gray-500 truncate">{user.email}</p>
              <p className="text-xs text-blue-600 font-medium mt-1">{user.role}</p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation - Toujours juste des icônes quand collapsed */}
      <nav className="p-3 space-y-1 h-[calc(100vh-240px)] overflow-y-auto">
        {menuItems.map((item, index) => {
          const Icon = item.icon;
          return (
            <Link
              key={index}
              to={item.path}
              title={isCollapsed ? item.label : ''}
              className={`flex items-center rounded-lg px-3 py-2.5 transition-colors no-underline ${item.active
                ? 'bg-blue-50 text-blue-700'
                : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                } ${isCollapsed ? 'justify-center' : ''}`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${item.active ? 'text-blue-600' : 'text-gray-500'}`} />
                {item.active && isCollapsed && (
                  <div className="absolute -top-1 -right-1 w-2 h-2 bg-blue-600 rounded-full border border-white"></div>
                )}
              </div>
              
              {!isCollapsed && (
                <>
                  <span className="ml-3 font-medium text-sm truncate flex-1">
                    {item.label}
                  </span>
                  {item.active && (
                    <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                  )}
                </>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Support Section - Icônes seulement quand collapsed */}
      <div className="p-3 border-t border-gray-200">
        {isCollapsed ? (
          <div className="space-y-2">
            {supportItems.map((item, index) => {
              const Icon = item.icon;
              return (
                <Link
                  key={index}
                  to={item.path}
                  title={item.label}
                  className="flex items-center justify-center rounded-lg px-3 py-2.5 text-gray-700 hover:bg-gray-50 transition-colors no-underline"
                >
                  <Icon className="w-5 h-5 text-gray-500" />
                </Link>
              );
            })}
          </div>
        ) : (
          <>
            <div className="mb-2">
              <p className="text-xs font-medium text-gray-500 px-3">Support</p>
            </div>
            {supportItems.map((item, index) => {
              const Icon = item.icon;
              return (
                <Link
                  key={index}
                  to={item.path}
                  className="flex items-center rounded-lg px-3 py-2.5 text-gray-700 hover:bg-gray-50 transition-colors no-underline"
                >
                  <Icon className="w-5 h-5 text-gray-500" />
                  <span className="ml-3 font-medium text-sm">{item.label}</span>
                </Link>
              );
            })}
          </>
        )}
      </div>

      {/* Logout Section - Icône seule quand collapsed */}
      <div className="absolute bottom-0 left-0 right-0 p-3 border-t border-gray-200 bg-white">
        {isCollapsed ? (
          <button
            onClick={handleLogout}
            title="Déconnexion"
            className="w-full flex items-center justify-center rounded-lg px-3 py-2.5 text-gray-700 hover:bg-red-50 hover:text-red-600 transition-colors"
          >
            <LogOut className="w-5 h-5 text-gray-500" />
          </button>
        ) : (
          <button
            onClick={handleLogout}
            className="w-full flex items-center rounded-lg px-3 py-2.5 text-gray-700 hover:bg-red-50 hover:text-red-600 transition-colors"
          >
            <LogOut className="w-5 h-5 text-gray-500" />
            <span className="ml-3 font-medium text-sm">Déconnexion</span>
          </button>
        )}
      </div>

      {/* Toggle Button en bas quand collapsed */}
      {isCollapsed && (
        <button
          onClick={onToggle}
          className="absolute bottom-16 left-1/2 transform -translate-x-1/2 w-7 h-7 rounded border border-gray-300 bg-white hover:bg-gray-50 flex items-center justify-center transition-colors shadow-sm"
          title="Ouvrir le menu"
        >
          <ChevronRight className="w-3.5 h-3.5 text-gray-600" />
        </button>
      )}

      {/* Custom Scrollbar */}
      <style>{`
        nav {
          scrollbar-width: thin;
          scrollbar-color: #cbd5e1 transparent;
        }
        
        nav::-webkit-scrollbar {
          width: 4px;
        }
        
        nav::-webkit-scrollbar-track {
          background: transparent;
        }
        
        nav::-webkit-scrollbar-thumb {
          background-color: #cbd5e1;
          border-radius: 20px;
        }
        
        nav::-webkit-scrollbar-thumb:hover {
          background-color: #94a3b8;
        }
      `}</style>
    </div>
  );
}
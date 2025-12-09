
import React from 'react';
import { 
  Home, 
  Search, 
  PlusCircle, 
  Settings, 
  LogOut, 
  MessageSquare,
  Star,
  ChevronRight,
  Bell,
  BarChart3,
  User,
  Shield,
  HelpCircle,
  Building
} from 'lucide-react'; // Ajouté Building icon
import { Link, useLocation } from 'react-router-dom';

export default function Sidebar({ isCollapsed, onToggle, user }) {
  const location = useLocation();
  
  const menuItems = [
    { icon: Home, label: 'Tableau de bord', path: '/dashboard-etudiant', active: location.pathname === '/dashboard-etudiant' },
    { icon: Search, label: 'Rechercher', path: '/search', active: location.pathname === '/search' },
    { icon: PlusCircle, label: 'Ajouter Une Maison', path: '/AddHouse', active: location.pathname === '/AddHouse' },
    { icon: Building, label: 'Voir Mes Maisons', path: '/houses', active: location.pathname === '/houses' },
    { icon: MessageSquare, label: 'Les Demandes de Visite', path: '/visits', active: location.pathname === '/visits' },
    { icon: BarChart3, label: 'Statistiques', path: '/stats', active: location.pathname === '/stats' },
    { icon: Bell, label: 'Notifications', path: '/notifications', active: location.pathname === '/notifications' },
    { icon: Settings, label: 'Paramètres', path: '/settings', active: location.pathname === '/settings' },
  ];

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/auth';
  };

  return (
    <div className={`fixed left-0 top-0 h-screen bg-gradient-to-b from-white to-blue-50/30 border-r border-blue-100/50 shadow-lg backdrop-blur-sm transition-all duration-300 ${
      isCollapsed ? 'w-20' : 'w-64'
    }`}>
      {/* Header avec toggle */}
      <div className="p-6 border-b border-blue-100/50">
        <div className="flex items-center justify-between">
          {!isCollapsed && (
            <div className="flex items-center space-x-3 no-underline">
              <div className="relative">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-md">
                  <User className="w-5 h-5 text-white" />
                </div>
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full border-2 border-white"></div>
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-gray-900">{user?.name || 'Utilisateur'}</span>
                <span className="text-xs text-gray-500">{user?.role || 'Membre'}</span>
              </div>
            </div>
          )}
          {isCollapsed && (
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-md mx-auto">
              <User className="w-5 h-5 text-white" />
            </div>
          )}
          <button
            onClick={onToggle}
            className="p-2 hover:bg-white/50 rounded-lg transition-colors backdrop-blur-sm no-underline"
          >
            <ChevronRight className={`w-4 h-4 text-blue-600 transition-transform duration-300 ${
              isCollapsed ? 'rotate-180' : ''
            }`} />
          </button>
        </div>
      </div>

      {/* Navigation principale */}
      <nav className="p-4 space-y-1 flex-1 overflow-y-auto">
        <div className="mb-2 px-2">
          {!isCollapsed && (
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Navigation</p>
          )}
        </div>
        
        {menuItems.map((item, index) => {
          const Icon = item.icon;
          return (
            <Link
              key={index}
              to={item.path}
              className={`group flex items-center rounded-xl px-3 py-3 transition-all duration-200 relative no-underline ${
                item.active
                  ? 'bg-gradient-to-r from-blue-500/10 to-indigo-500/10 text-blue-700 border border-blue-200/50 shadow-sm'
                  : 'text-gray-700 hover:bg-white/80 hover:text-blue-700 hover:shadow-sm'
              } ${isCollapsed ? 'justify-center' : ''}`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${item.active ? 'text-blue-600' : 'text-gray-500 group-hover:text-blue-600'}`} />
              </div>
              
              {!isCollapsed && (
                <>
                  <span className={`ml-3 font-medium ${item.active ? 'text-blue-700' : 'text-gray-700'}`}>
                    {item.label}
                  </span>
                  {item.active && (
                    <div className="absolute right-3 w-2 h-2 bg-blue-500 rounded-full"></div>
                  )}
                </>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Section inférieure */}
      <div className="p-4 border-t border-blue-100/50 space-y-2">
        <button
          onClick={handleLogout}
          className={`group flex items-center w-full rounded-xl px-3 py-3 transition-all duration-200 text-gray-700 hover:bg-red-50/80 hover:text-red-600 no-underline ${
            isCollapsed ? 'justify-center' : ''
          }`}
        >
          <LogOut className="w-5 h-5 text-gray-500 group-hover:text-red-600" />
          {!isCollapsed && <span className="ml-3 font-medium">Déconnexion</span>}
        </button>

        {!isCollapsed && user && (
          <div className="mt-4 p-3 bg-gradient-to-r from-blue-50 to-indigo-50/50 rounded-xl border border-blue-200/50">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-blue-600" />
              <div>
                <p className="text-xs font-medium text-gray-900">Compte {user.role}</p>
                <p className="text-xs text-gray-500">Gestion des propriétés</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
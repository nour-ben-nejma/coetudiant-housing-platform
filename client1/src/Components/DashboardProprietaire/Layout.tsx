// src/Components/DashboardLayout.js
import React, { useState, useEffect } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import Sidebar from './Sidebar.tsx';

interface DashboardLayoutProps {
  children?: React.ReactNode;
}

interface User {
  name: string;
  email: string;
  role: string;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    const token = localStorage.getItem('token');

    if (!token) {
      window.location.href = '/auth';
      return;
    }

    if (userData) {
      try {
        const parsedUser = JSON.parse(userData);
        setUser({
          name: parsedUser.name || parsedUser.email?.split('@')[0] || "Utilisateur",
          email: parsedUser.email || "",
          role: parsedUser.role === 'Proprietaire' ? 'Propriétaire' : 'Étudiant'
        });
      } catch (error) {
        console.error('Erreur utilisateur:', error);
      }
    }
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-blue-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-blue-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 transition-colors duration-300">
      {/* Sidebar - commence en haut */}
      <Sidebar
        isCollapsed={isSidebarCollapsed}
        onToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        user={user}
      />

      {/* Contenu principal - Pas de marge en haut */}
      <main className={`transition-all duration-300 ${isSidebarCollapsed ? 'ml-20' : 'ml-64'}`}>
        {/* Le padding est seulement sur les côtés */}
        <div className="p-6">
          {children || <Outlet />}
        </div>
      </main>
    </div>
  );
}
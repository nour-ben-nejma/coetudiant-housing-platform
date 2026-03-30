// src/Components/DashboardLayout.js
import React, { useState, useEffect } from 'react';
import { Outlet, Navigate } from 'react-router-dom';

interface DashboardLayoutProps {
  children?: React.ReactNode;
}

interface User {
  name: string;
  email: string;
  role: string;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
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
      <div className="min-h-screen bg-emerald-50/30 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-airbnb-green"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
        {children || <Outlet />}
      </main>
    </div>
  );
}
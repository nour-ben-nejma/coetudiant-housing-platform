// src/App.js
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { ThemeProvider } from './Contexts/ThemeContext.tsx';
import RoleSelection from './Components/RoleSelection.tsx';
import Navbar from './Components/Navbar.tsx';
import AuthForm from './Components/AuthForm.tsx';
import StudentForm from './Components/StudentForm.tsx';
import ProprietaireForm from './Components/ProprietaireForm.tsx';
import AddHouse from './Components/DashboardProprietaire/AddHouse.tsx';
import DashboardLayout from './Components/DashboardProprietaire/Layout.tsx';
import Dashboard from './Components/DashboardProprietaire/DashboardProp.tsx';
import Houses from './Components/DashboardProprietaire/Houses.tsx';
import HouseDetails from './Components/DashboardProprietaire/PropertyDetails.tsx';
import EditHouse from './Components/DashboardProprietaire/EditHouse.tsx';
import OwnerVisits from './Components/DashboardProprietaire/OwnerVisits.tsx';
import StudentLayout from './Components/DashboardStudent/Layout.tsx';
import DashboardStudent from './Components/DashboardStudent/DashboardStudent.tsx';
import Profile from './Components/Profile.tsx';
import Favoris from './Components/Favoris.tsx';
import PropertyDetails from './Components/PropertyDetails.tsx';
import VisitRequests from './Components/VisitRequests.tsx';
import Notifications from './Components/Notifications.tsx';
import Settings from './Components/Settings.tsx';
// Import Admin Components
import DashboardAdminLayout from './Components/DashboardAdmin/Layout.tsx';
import DashboardAdmin from './Components/DashboardAdmin/DashboardAdmin.tsx';
import PendingUsers from './Components/DashboardAdmin/PendingUsers.tsx';
import HomeSearch from './pages/HomeSearch.tsx';
import ForgotPassword from './Components/ForgotPassword.tsx';
import ResetPassword from './Components/ResetPassword.tsx';
import './index.css';

// Composant pour gérer l'affichage conditionnel de (anciennement) la Navbar
function AppContent() {
  const location = useLocation();

  useEffect(() => {
    // Auth logic if needed for global state
  }, [location]);

  return (
    <div className="App bg-gray-50 min-h-screen">
      <Navbar />

      <div className="pt-20 min-h-screen">
        <Routes>
          {/* Routes publiques */}
          <Route path="/" element={
            localStorage.getItem('user') && JSON.parse(localStorage.getItem('user')).role === 'Proprietaire'
              ? <Navigate to="/dashboard" replace />
              : <StudentLayout />
          }>
            <Route index element={<DashboardStudent />} />
            <Route path="favoris" element={<Favoris />} />
            <Route path="visites" element={<VisitRequests />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="settings" element={<Settings />} />
          </Route>
          <Route path="/roles" element={<RoleSelection />} />
          <Route path="/auth" element={<AuthForm />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/StudentForm" element={<StudentForm />} />
          <Route path="/ProprietaireForm" element={<ProprietaireForm />} />
          {/* Profile - accessible to ALL roles */}
          <Route path="/profile" element={<Profile />} />

          {/* Espace ÉTUDIANT (legacy / backup) */}
          <Route path="/student" element={<Navigate to="/" replace />} />

          {/* Property Details (outside layout for full width) */}
          <Route path="/property/:id" element={<HouseDetails />} />

          {/* Espace PROPRIÉTAIRE */}
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/add-house" element={<AddHouse />} />
            <Route path="/my-properties" element={<Houses />} />
            <Route path="property/:id" element={<HouseDetails />} />
            <Route path="edit-house/:id" element={<EditHouse />} />
            <Route path="/visits" element={<OwnerVisits />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/settings" element={<Settings />} />

            {/* Routes partagées ou spécifiques proprio */}
            <Route path="/stats" element={<div>Statistiques</div>} />
          </Route>

          {/* Espace ADMIN */}
          <Route path="/admin" element={<DashboardAdminLayout />}>
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardAdmin />} />
            <Route path="pending-users" element={<PendingUsers />} />
            <Route path="settings" element={<div>Paramètres Admin (À venir)</div>} />
          </Route>

          {/* Route 404 */}
          <Route path="*" element={
            <div className="min-h-screen flex items-center justify-center">
              <div className="text-center p-8 bg-white rounded-2xl shadow-lg max-w-md mx-4">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Page non trouvée</h2>
                <a
                  href="/"
                  className="inline-block px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all shadow-md hover:shadow-lg"
                >
                  Retour à l'accueil
                </a>
              </div>
            </div>
          } />
        </Routes>
      </div>
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <Router>
        <AppContent />
      </Router>
    </ThemeProvider>
  );
}

export default App;
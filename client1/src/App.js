// src/App.js
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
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
import OwnerVisits from './Components/DashboardProprietaire/OwnerVisits.tsx';
import StudentLayout from './Components/DashboardStudent/Layout.tsx';
import DashboardStudent from './Components/DashboardStudent/DashboardStudent.tsx';
import Profile from './Components/Profile.tsx';
import Favoris from './Components/Favoris.tsx';
import PropertyDetails from './Components/PropertyDetails.tsx';
import VisitRequests from './Components/VisitRequests.tsx';
import Notifications from './Components/Notifications.tsx';
import Settings from './Components/Settings.tsx';
import './index.css';

// Composant pour gérer l'affichage conditionnel de la Navbar
function AppContent() {
  const location = useLocation();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    setIsLoggedIn(!!token);
  }, [location]);

  // Définir les routes où la navbar ne doit PAS apparaître
  // Main routes for dashboards + public forms
  const showNavbarRoutes = ['/', '/auth', '/StudentForm', '/ProprietaireForm'];
  const shouldShowNavbar = showNavbarRoutes.includes(location.pathname);

  return (
    <div className="App">
      {shouldShowNavbar && <Navbar />}

      <div className={shouldShowNavbar ? "pt-16" : ""}>
        <Routes>
          {/* Routes publiques */}
          <Route path="/" element={<RoleSelection />} />
          <Route path="/auth" element={<AuthForm />} />
          <Route path="/StudentForm" element={<StudentForm />} />
          <Route path="/ProprietaireForm" element={<ProprietaireForm />} />

          {/* Espace ÉTUDIANT */}
          <Route path="/student" element={<StudentLayout />}>
            <Route index element={<DashboardStudent />} /> {/* /student */}
            <Route path="dashboard" element={<DashboardStudent />} /> {/* /student/dashboard */}
            <Route path="profile" element={<Profile />} />
            <Route path="search" element={<div>Page Recherche (À créer)</div>} />
            <Route path="favoris" element={<Favoris />} />
            <Route path="visites" element={<VisitRequests />} />
            <Route path="messages" element={<div>Messagerie (À créer)</div>} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="settings" element={<Settings />} />
          </Route>

          {/* Property Details (outside layout for full width) */}
          <Route path="/property/:id" element={<HouseDetails />} />

          {/* Espace PROPRIÉTAIRE */}
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/add-house" element={<AddHouse />} />
            <Route path="/my-properties" element={<Houses />} />
            <Route path="/property/:id" element={<HouseDetails />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/visits" element={<OwnerVisits />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/settings" element={<Settings />} />

            {/* Routes partagées ou spécifiques proprio */}
            <Route path="/stats" element={<div>Statistiques</div>} />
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
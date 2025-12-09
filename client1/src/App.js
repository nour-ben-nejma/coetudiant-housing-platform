// src/App.js
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import RoleSelection from './Components/RoleSelection.tsx';
import Navbar from './Components/Navbar.tsx';
import AuthForm from './Components/AuthForm.tsx';
import StudentForm from './Components/StudentForm.tsx';
import ProprietaireForm from './Components/ProprietaireForm.tsx';
import AddHouse from './Components/DashboardProprietaire/AddHouse.tsx';
import DashboardLayout from './Components/DashboardProprietaire/Layout.tsx';
import Dashboard from './Components/DashboardProprietaire/DashboardProp.tsx';
import Houses from './Components/DashboardProprietaire/Houses.tsx';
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
  const hideNavbarRoutes = [
    '/dashboard-etudiant',
    '/AddHouse',
    '/messages',
    '/favorites',
    '/stats',
    '/notifications',
    '/settings',
    '/search'
  ];

  const shouldShowNavbar = !hideNavbarRoutes.includes(location.pathname) && !isLoggedIn;

  return (
    <div className="App">
      {shouldShowNavbar && <Navbar />}
      
      <Routes>
        {/* Routes publiques (sans sidebar) */}
        <Route path="/" element={<RoleSelection />} />
        <Route path="/auth" element={<AuthForm />} />
        <Route path="/StudentForm" element={<StudentForm />} />
        <Route path="/ProprietaireForm" element={<ProprietaireForm />} />
        
        {/* Routes AVEC sidebar (sans navbar) */}
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard-etudiant" element={<Dashboard />} />
          <Route path="/AddHouse" element={<AddHouse />} />
          <Route path="/search" element={<div>Page de recherche</div>} />
          <Route path="/Houses" element={<Houses />} />
          <Route path="/favorites" element={<div>Favoris</div>} />
          <Route path="/stats" element={<div>Statistiques</div>} />
          <Route path="/notifications" element={<div>Notifications</div>} />
          <Route path="/settings" element={<div>Paramètres</div>} />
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
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
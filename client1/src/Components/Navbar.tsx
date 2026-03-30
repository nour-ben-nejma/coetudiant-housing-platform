// src/Components/Navbar.tsx
import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, Search, UserCircle } from "lucide-react";

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const menuRef = useRef<HTMLDivElement>(null);

  // Authentication state
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;
  const isLoggedIn = !!token && !!user;
  const logoLink = isLoggedIn && user.role === 'Proprietaire' ? '/dashboard' : '/';

  // Close menu on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsMenuOpen(false);
    navigate('/auth');
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200 h-20 flex items-center shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex items-center justify-between">

        {/* Logo */}
        <Link to={logoLink} className="flex items-center space-x-2 no-underline text-airbnb-green">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-airbnb-green">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
            <polyline points="9 22 9 12 15 12 15 22"></polyline>
          </svg>
          <span className="text-2xl font-bold tracking-tight text-airbnb-green hidden md:block">CoEtudiant</span>
        </Link>

        {/* Central Search Bar (Student style) */}
        <div className="hidden md:flex items-center shadow-sm hover:shadow-md border border-gray-300 rounded-full px-4 py-2 transition-shadow duration-200 cursor-pointer">
          <div className="font-semibold text-sm px-4 border-r border-gray-300 text-gray-900">
            Toute la Tunisie
          </div>
          <div className="font-semibold text-sm px-4 border-r border-gray-300 text-gray-900">
            Proche fac
          </div>
          <div className="text-sm px-4 text-gray-500">
            Colocation / Chambres
          </div>
          <div className="bg-airbnb-green p-2 rounded-full text-white">
            <Search className="w-4 h-4" />
          </div>
        </div>

        {/* Right Nav (User menu) */}
        <div className="flex items-center space-x-4">
          {(!isLoggedIn || user.role === 'Étudiant') && (
            <Link to="/ProprietaireForm" className="hidden lg:block text-sm font-semibold text-gray-700 hover:bg-gray-100 px-4 py-2 rounded-full transition-colors no-underline">
              Mettre mon logement
            </Link>
          )}

          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="flex items-center space-x-2 border border-gray-300 p-2 pl-3 rounded-full hover:shadow-md transition-shadow bg-white"
            >
              <Menu className="w-5 h-5 text-gray-600" />
              <UserCircle className="w-7 h-7 text-gray-500" />
            </button>

            {/* Dropdown Menu */}
            {isMenuOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-lg border border-gray-200 py-2 overflow-hidden flex flex-col z-50">
                {isLoggedIn ? (
                  <>
                    <div className="px-4 py-3 border-b border-gray-100 flex flex-col">
                      <span className="font-bold text-gray-900">{user.name || "Utilisateur"}</span>
                      <span className="text-xs text-airbnb-green font-medium">{user.role}</span>
                    </div>

                    <div className="py-2">
                      <Link to="/" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 no-underline" onClick={() => setIsMenuOpen(false)}>
                        Accueil / Recherche
                      </Link>

                      {user.role === 'Étudiant' && (
                        <>
                          <Link to="/" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 no-underline" onClick={() => setIsMenuOpen(false)}>Tableau de bord</Link>
                          <Link to="/favoris" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 no-underline" onClick={() => setIsMenuOpen(false)}>Mes Favoris</Link>
                          <Link to="/visites" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 no-underline" onClick={() => setIsMenuOpen(false)}>Mes Visites</Link>
                          <Link to="/profile" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 no-underline" onClick={() => setIsMenuOpen(false)}>Mon Profil</Link>
                        </>
                      )}

                      {user.role === 'Proprietaire' && (
                        <>
                          <Link to="/dashboard" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 no-underline" onClick={() => setIsMenuOpen(false)}>Tableau de bord</Link>
                          <Link to="/my-properties" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 no-underline" onClick={() => setIsMenuOpen(false)}>Mes Logements</Link>
                          <Link to="/visits" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 no-underline" onClick={() => setIsMenuOpen(false)}>Demandes de visite</Link>
                          <Link to="/add-house" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 no-underline" onClick={() => setIsMenuOpen(false)}>Ajouter un bien</Link>
                          <Link to="/profile" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 no-underline" onClick={() => setIsMenuOpen(false)}>Mon Profil</Link>
                        </>
                      )}

                      {user.role === 'Admin' && (
                        <>
                          <Link to="/admin/dashboard" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 no-underline font-bold text-red-600" onClick={() => setIsMenuOpen(false)}>Console d'administration</Link>
                          <Link to="/admin/pending-users" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 no-underline" onClick={() => setIsMenuOpen(false)}>Utilisateurs en attente</Link>
                        </>
                      )}
                    </div>

                    <div className="border-t border-gray-100 py-1">
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                      >
                        Se déconnecter
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <Link to="/auth" className="block px-4 py-3 text-sm font-semibold text-gray-900 hover:bg-gray-100 no-underline" onClick={() => setIsMenuOpen(false)}>
                      Connexion
                    </Link>
                    <Link to="/roles" className="block px-4 py-3 text-sm text-gray-700 hover:bg-gray-100 no-underline" onClick={() => setIsMenuOpen(false)}>
                      Inscription
                    </Link>
                    <div className="border-t border-gray-100 py-2">
                      <Link to="/ProprietaireForm" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 no-underline" onClick={() => setIsMenuOpen(false)}>
                        Mettre mon logement en ligne
                      </Link>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;

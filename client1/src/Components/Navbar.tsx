// src/Components/Navbar.tsx
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X, Search, Home, LogIn, ChevronDown } from "lucide-react";

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Navbar fixe */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-100 h-16 flex items-center shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex items-center justify-between">

          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">C</span>
            </div>
            <span className="text-xl font-bold text-gray-900">CoEtudiant</span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            <Link to="/" className="text-gray-700 hover:text-blue-600 font-medium transition-colors flex items-center space-x-1">
              <Home className="w-4 h-4" />
              <span>Accueil</span>
            </Link>
            <Link to="/auth" className="text-gray-700 hover:text-blue-600 font-medium transition-colors flex items-center space-x-1">
              <LogIn className="w-4 h-4" />
              <span>Connexion</span>
            </Link>

            {/* Dropdown */}
            
          </div>

          {/* Search + Mobile Toggle */}
          <div className="flex items-center space-x-4">
            {/* Search Bar (desktop) */}
            

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsOpen(true)}
              className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <Menu className="w-5 h-5 text-gray-700" />
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <div className={`fixed inset-0 z-50 md:hidden transition-opacity ${isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}>
        {/* Backdrop */}
        <div className="absolute inset-0 bg-black bg-opacity-50" onClick={() => setIsOpen(false)} />

        {/* Panel */}
        <div className={`absolute right-0 top-0 h-full w-80 bg-white shadow-2xl transform transition-transform ${isOpen ? "translate-x-0" : "translate-x-full"}`}>
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">C</span>
                </div>
                <span className="text-xl font-bold text-gray-900">CoEtudiant</span>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Search */}
            <div className="flex items-center bg-gray-50 rounded-xl px-4 py-3 border border-gray-200">
              <Search className="w-5 h-5 text-gray-500 mr-3" />
              <input
                type="text"
                placeholder="Rechercher..."
                className="bg-transparent outline-none flex-1 text-sm placeholder-gray-500"
              />
            </div>

            {/* Menu Items */}
            <nav className="space-y-3">
              <Link to="/" className="flex items-center space-x-3 text-gray-700 hover:text-blue-600 font-medium p-2 rounded-lg hover:bg-gray-50 transition-all">
                <Home className="w-5 h-5" />
                <span>Accueil</span>
              </Link>
              <Link to="/auth" className="flex items-center space-x-3 text-gray-700 hover:text-blue-600 font-medium p-2 rounded-lg hover:bg-gray-50 transition-all">
                <LogIn className="w-5 h-5" />
                <span>Connexion</span>
              </Link>
              <div className="space-y-1">
                <button className="w-full flex items-center justify-between text-gray-700 hover:text-blue-600 font-medium p-2 rounded-lg hover:bg-gray-50 transition-all">
                  <span>Plus</span>
                  <ChevronDown className="w-4 h-4" />
                </button>
                <div className="ml-7 space-y-1">
                  <Link to="#" className="block py-1.5 px-3 text-sm text-gray-600 hover:text-blue-600">À propos</Link>
                  <Link to="#" className="block py-1.5 px-3 text-sm text-gray-600 hover:text-blue-600">Contact</Link>
                  <Link to="#" className="block py-1.5 px-3 text-sm text-red-600 hover:text-red-700">Déconnexion</Link>
                </div>
              </div>
            </nav>
          </div>
        </div>
      </div>
    </>
  );
}

export default Navbar;
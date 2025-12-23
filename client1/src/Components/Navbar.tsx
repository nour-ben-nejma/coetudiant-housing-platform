// src/Components/Navbar.tsx
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X, Search, Home, LogIn, ChevronDown } from "lucide-react";
import { useTheme } from "../Contexts/ThemeContext.tsx";

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { t } = useTheme();

  return (
    <>
      {/* Navbar fixe */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-blue-100 h-16 flex items-center shadow-lg backdrop-blur-sm bg-white/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex items-center justify-between">

          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 group no-underline">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl flex items-center justify-center shadow-md group-hover:shadow-lg group-hover:scale-105 transition-all duration-300">
              <span className="text-white font-bold text-lg">C</span>
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-bold bg-gradient-to-r from-blue-700 to-indigo-800 bg-clip-text text-transparent">CoEtudiant</span>
              <span className="text-xs text-gray-500 -mt-1">{t.learnTogether}</span>
            </div>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-6">
            <Link
              to="/"
              className="flex items-center space-x-2 px-4 py-2 rounded-xl text-gray-700 hover:text-blue-700 hover:bg-white font-medium transition-all duration-200 shadow-sm hover:shadow-md border border-transparent hover:border-blue-100 no-underline"
            >
              <Home className="w-5 h-5" />
              <span className="font-semibold">{t.home}</span>
            </Link>
            <Link
              to="/auth"
              className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 no-underline"
            >
              <LogIn className="w-5 h-5" />
              <span>{t.login}</span>
            </Link>
          </div>

          {/* Search + Mobile Toggle */}
          <div className="flex items-center space-x-4">
            {/* Search Bar (desktop) */}
            <div className="hidden md:flex items-center bg-white/90 backdrop-blur-sm rounded-xl px-4 py-2.5 border border-blue-200 shadow-inner hover:shadow-md transition-all duration-200 w-64">
              <Search className="w-4 h-4 text-blue-500 mr-3" />
              <input
                type="text"
                placeholder={t.searchCourse}
                className="bg-transparent outline-none flex-1 text-sm text-gray-700 placeholder-gray-400"
              />
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsOpen(true)}
              className="md:hidden p-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-md hover:shadow-lg"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <div className={`fixed inset-0 z-50 md:hidden transition-opacity duration-300 ${isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}>
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-gradient-to-br from-blue-900/30 to-indigo-900/20 backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        />

        {/* Panel */}
        <div className={`absolute right-0 top-0 h-full w-80 bg-gradient-to-b from-white to-blue-50/30 shadow-2xl transform transition-transform duration-300 ${isOpen ? "translate-x-0" : "translate-x-full"}`}>
          <div className="p-6 border-b border-blue-100/50 bg-white/80 backdrop-blur-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl flex items-center justify-center shadow-md">
                  <span className="text-white font-bold text-lg">C</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xl font-bold bg-gradient-to-r from-blue-700 to-indigo-800 bg-clip-text text-transparent">CoEtudiant</span>
                  <span className="text-xs text-gray-500">Apprendre ensemble</span>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 rounded-xl hover:bg-red-50 text-red-500 hover:text-red-600 transition-all duration-200"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>

          <div className="p-6 space-y-6 overflow-y-auto h-[calc(100%-88px)]">
            {/* Search */}
            <div className="flex items-center bg-white rounded-xl px-4 py-3 border border-blue-200 shadow-sm">
              <Search className="w-5 h-5 text-blue-600 mr-3" />
              <input
                type="text"
                placeholder="Rechercher un cours..."
                className="bg-transparent outline-none flex-1 text-sm text-gray-700 placeholder-gray-400"
              />
            </div>

            {/* Menu Items */}
            <nav className="space-y-2">
              <Link
                to="/"
                className="flex items-center space-x-3 text-gray-700 hover:text-blue-700 font-medium p-3 rounded-xl hover:bg-white/80 transition-all duration-200 border border-transparent hover:border-blue-200 shadow-sm hover:shadow-md no-underline"
                onClick={() => setIsOpen(false)}
              >
                <div className="w-8 h-8 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-lg flex items-center justify-center">
                  <Home className="w-4 h-4 text-blue-600" />
                </div>
                <span>{t.home}</span>
              </Link>
              <Link
                to="/auth"
                className="flex items-center space-x-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium p-3 rounded-xl shadow-lg transition-all duration-200 hover:shadow-xl hover:from-blue-700 hover:to-indigo-700 no-underline"
                onClick={() => setIsOpen(false)}
              >
                <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                  <LogIn className="w-4 h-4" />
                </div>
                <span>{t.login}</span>
              </Link>

              <div className="pt-4 border-t border-blue-100/50">
                <button className="w-full flex items-center justify-between text-gray-600 hover:text-blue-700 font-medium p-3 rounded-xl hover:bg-white/80 transition-all duration-200 no-underline">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg flex items-center justify-center">
                      <ChevronDown className="w-4 h-4 text-gray-600" />
                    </div>
                    <span>{t.moreOptions}</span>
                  </div>
                  <ChevronDown className="w-4 h-4 transform group-hover:rotate-180 transition-transform duration-200" />
                </button>
                <div className="ml-11 space-y-1 mt-2">
                  <Link
                    to="#"
                    className="block py-2.5 px-4 text-sm text-gray-600 hover:text-blue-700 hover:bg-white/50 rounded-lg transition-all duration-200 no-underline"
                    onClick={() => setIsOpen(false)}
                  >
                    {t.aboutUs}
                  </Link>
                  <Link
                    to="#"
                    className="block py-2.5 px-4 text-sm text-gray-600 hover:text-blue-700 hover:bg-white/50 rounded-lg transition-all duration-200 no-underline"
                    onClick={() => setIsOpen(false)}
                  >
                    {t.contactUs}
                  </Link>
                  <Link
                    to="#"
                    className="block py-2.5 px-4 text-sm text-red-600 hover:text-red-700 hover:bg-red-50/50 rounded-lg transition-all duration-200 mt-2 border-t border-red-100/50 pt-2 no-underline"
                    onClick={() => setIsOpen(false)}
                  >
                    {t.logout}
                  </Link>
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

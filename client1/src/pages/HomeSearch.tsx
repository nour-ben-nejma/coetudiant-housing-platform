import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useTheme } from '../Contexts/ThemeContext.tsx';
import PropertyCard from '../Components/PropertyCard.tsx';
import { SlidersHorizontal, MapPin, Users, Euro, X, LogIn, UserPlus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

// ---- Guest Welcome Popup Modal ----
function GuestPopup({ onClose }: { onClose: () => void }) {
    const overlayRef = useRef<HTMLDivElement>(null);

    const handleOverlayClick = (e: React.MouseEvent) => {
        if (e.target === overlayRef.current) onClose();
    };

    useEffect(() => {
        const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [onClose]);

    return (
        <div
            ref={overlayRef}
            onClick={handleOverlayClick}
            className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center bg-black/25 backdrop-blur-sm px-0 sm:px-4"
        >
            <div className="w-full sm:max-w-xs bg-white sm:rounded-2xl rounded-t-2xl overflow-hidden shadow-xl animate-popup">

                {/* Header */}
                <div className="bg-airbnb-green px-5 py-4 relative">
                    <button onClick={onClose} className="absolute top-3 right-3 p-1.5 bg-white/10 hover:bg-white/20 rounded-lg transition-all">
                        <X className="w-3 h-3 text-white" />
                    </button>
                    <p className="text-[9px] font-bold text-airbnb-gold uppercase tracking-widest mb-1">✨ Accès personnalisé</p>
                    <h2 className="text-base font-bold text-white leading-snug">
                        Trouvez votre logement idéal
                    </h2>
                    <p className="text-[11px] text-white/55 mt-1 font-normal leading-relaxed">
                        Connectez-vous pour voir des résultats adaptés à votre université, budget et préférences.
                    </p>
                </div>

                {/* Body */}
                <div className="px-5 py-4">
                    <div className="flex flex-col gap-2 mb-4">
                        {[
                            '🎓 Logements proches de votre faculté',
                            '💰 Filtres adaptés à votre budget',
                            '⭐ Sauvegarde de vos favoris',
                        ].map((item, i) => (
                            <div key={i} className="flex items-center gap-2 text-[11px] font-medium text-gray-600">
                                <div className="w-1 h-1 rounded-full bg-airbnb-gold flex-shrink-0" />
                                {item}
                            </div>
                        ))}
                    </div>

                    <div className="flex gap-2">
                        <Link to="/roles" onClick={onClose}
                            className="no-underline flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-airbnb-green text-white font-medium text-xs rounded-xl hover:bg-airbnb-dark transition-all active:scale-95">
                            <UserPlus className="w-3.5 h-3.5" /> S'inscrire
                        </Link>
                        <Link to="/auth" onClick={onClose}
                            className="no-underline flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-gray-50 text-gray-600 font-medium text-xs rounded-xl hover:bg-gray-100 transition-all border border-gray-100 active:scale-95">
                            <LogIn className="w-3.5 h-3.5" /> Se connecter
                        </Link>
                    </div>

                    <button onClick={onClose} className="w-full mt-3 text-[10px] text-gray-400 hover:text-gray-500 transition-colors">
                        Continuer sans compte
                    </button>
                </div>
            </div>

            <style>{`
              @keyframes popup {
                from { opacity: 0; transform: translateY(14px); }
                to   { opacity: 1; transform: translateY(0); }
              }
              .animate-popup { animation: popup 0.2s ease-out both; }
            `}</style>
        </div>
    );
}

// ---- Main Component ----
export default function HomeSearch() {
    const navigate = useNavigate();
    const [homes, setHomes] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [showPopup, setShowPopup] = useState(false);

    // Filters
    const [location, setLocation] = useState('');
    const [capacity, setCapacity] = useState('');
    const [priceMax, setPriceMax] = useState(1000);

    useEffect(() => {
        const token = localStorage.getItem('token');
        const userStr = localStorage.getItem('user');
        const user = userStr ? JSON.parse(userStr) : null;

        if (token && user && user.role === 'Proprietaire') {
            navigate('/dashboard');
            return;
        }

        const loggedIn = !!token;
        setIsLoggedIn(loggedIn);
        fetchHomes(loggedIn);

        if (!loggedIn) {
            const timer = setTimeout(() => setShowPopup(true), 1000);
            return () => clearTimeout(timer);
        }
    }, []);

    const fetchHomes = async (loggedIn: boolean) => {
        setLoading(true);
        try {
            if (loggedIn) {
                const token = localStorage.getItem('token');
                const res = await axios.get('http://localhost:3500/api/search/smart', {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setHomes(res.data.data || []);
            } else {
                const params = new URLSearchParams();
                if (location) params.append('ville', location);
                if (capacity) params.append('chambres', capacity);
                if (priceMax) params.append('budgetMax', priceMax.toString());
                const res = await axios.get(`http://localhost:3500/api/search/public?${params.toString()}`);
                setHomes(res.data.data || []);
            }
        } catch (error) {
            console.error('Erreur chargement annonces:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        fetchHomes(isLoggedIn);
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full mt-20 sm:mt-24">

            {/* Guest Popup */}
            {showPopup && !isLoggedIn && <GuestPopup onClose={() => setShowPopup(false)} />}

            {/* Title + Filters */}
            <div className="flex flex-col gap-3 mb-8">
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
                    Trouvez votre logement étudiant
                </h1>

                <form onSubmit={handleSearch} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="flex items-center bg-white border border-gray-200 rounded-2xl px-4 py-3 shadow-sm">
                        <MapPin className="w-4 h-4 text-airbnb-gold mr-2 flex-shrink-0" />
                        <input
                            type="text"
                            placeholder="Ville (ex: Tunis)"
                            className="bg-transparent outline-none w-full text-sm font-medium"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                        />
                    </div>

                    <div className="flex items-center bg-white border border-gray-200 rounded-2xl px-4 py-3 shadow-sm">
                        <Users className="w-4 h-4 text-airbnb-gold mr-2 flex-shrink-0" />
                        <input
                            type="number"
                            placeholder="Chambres (ex: 2)"
                            className="bg-transparent outline-none w-full text-sm font-medium"
                            value={capacity}
                            onChange={(e) => setCapacity(e.target.value)}
                        />
                    </div>

                    <div className="flex items-center bg-white border border-gray-200 rounded-2xl px-4 py-3 shadow-sm gap-2">
                        <Euro className="w-4 h-4 text-airbnb-gold flex-shrink-0" />
                        <span className="text-sm text-gray-500 whitespace-nowrap">Max:</span>
                        <input
                            type="range" min="100" max="2000" step="50"
                            className="flex-1 border-none p-0 accent-airbnb-green"
                            value={priceMax}
                            onChange={(e) => setPriceMax(parseInt(e.target.value))}
                        />
                        <span className="text-sm font-bold text-airbnb-green whitespace-nowrap">{priceMax} DT</span>
                    </div>

                    <button type="submit" className="flex items-center justify-center gap-2 bg-airbnb-green text-white py-3 px-6 rounded-2xl hover:bg-airbnb-dark transition-all shadow-md font-bold text-sm">
                        <SlidersHorizontal className="w-4 h-4" />
                        Rechercher
                    </button>
                </form>
            </div>

            {/* Grid */}
            {loading ? (
                <div className="flex justify-center items-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-airbnb-green"></div>
                </div>
            ) : homes.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {homes.map(home => (
                        <PropertyCard key={home._id} property={home} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-20 bg-gray-50 rounded-2xl border border-dashed border-gray-300">
                    <h2 className="text-xl font-bold text-gray-700 mb-2">Aucun logement trouvé</h2>
                    <p className="text-gray-500">Essayez de modifier vos filtres pour voir d'autres résultats.</p>
                </div>
            )}
        </div>
    );
}

import React, { useEffect, useState } from "react";
import {
  Heart,
  ChevronRight,
  TrendingUp,
  MapPin,
  BedDouble,
  Bath,
  ArrowRight,
  Calendar,
  Layers,
  UserCircle,
  Sparkles
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useTheme } from "../../Contexts/ThemeContext.tsx";

interface Property {
  _id: string;
  titre: string;
  prix: number;
  images: string[];
  adresse: { ville: string };
  type: string;
  matchScore?: number;
}

export default function DashboardStudent() {
  const navigate = useNavigate();
  const { t } = useTheme();

  const userStr = localStorage.getItem("user");
  const user = userStr ? JSON.parse(userStr) : null;
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [favoritedIds, setFavoritedIds] = useState<Set<string>>(new Set());
  const [visitCount, setVisitCount] = useState(0);

  useEffect(() => {
    fetchProperties();
    if (user) {
      loadUserFavorites();
      fetchVisitCount();
    }
  }, []);

  const fetchProperties = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      let res;
      if (token) {
        // Mode connecté : Recherche intelligente
        res = await axios.get("http://localhost:3500/api/search/smart", {
          headers: { Authorization: `Bearer ${token}` },
        });
      } else {
        // Mode public : Recherche simple (fallback)
        res = await axios.get("http://localhost:3500/api/search/public");
      }

      setProperties(res.data.data || []);
    } catch (err) {
      console.error("Erreur chargement propriétés :", err);
    } finally {
      setLoading(false);
    }
  };

  const loadUserFavorites = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;
      const res = await axios.get("http://localhost:3500/api/favorites", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.success && Array.isArray(res.data.data)) {
        setFavoritedIds(new Set(res.data.data.map((p: any) => p._id)));
      }
    } catch (err) {
      console.error("Erreur chargement favoris :", err);
    }
  };

  const fetchVisitCount = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:3500/api/visits/student", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setVisitCount(res.data.data?.length || 0);
    } catch (err) { /* ignore */ }
  };

  const toggleFavorite = async (homeId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const token = localStorage.getItem("token");
    if (!token) return navigate("/login");

    const wasFavorited = favoritedIds.has(homeId);
    setFavoritedIds(prev => {
      const next = new Set(prev);
      if (wasFavorited) next.delete(homeId); else next.add(homeId);
      return next;
    });

    try {
      if (wasFavorited) {
        await axios.delete(`http://localhost:3500/api/favorites/${homeId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
      } else {
        await axios.post(`http://localhost:3500/api/favorites/${homeId}`, {}, {
          headers: { Authorization: `Bearer ${token}` },
        });
      }
    } catch (err) {
      setFavoritedIds(prev => {
        const next = new Set(prev);
        if (wasFavorited) next.add(homeId); else next.delete(homeId);
        return next;
      });
    }
  };

  const getDisplayScore = (score?: number): number => {
    if (typeof score !== "number" || isNaN(score)) return 0;
    return Math.min(Math.round(score), 100);
  };

  return (
    <div className="min-h-screen bg-[#FDFDFF] text-slate-900 font-sans selection:bg-airbnb-green/10">
      {/* BRAND-HARMONIZED HERO */}
      <div className="relative pt-10 pb-6 px-6 overflow-hidden border-b border-slate-100 bg-white">
        {/* Artistic Accents (Brand Green) */}
        <div className="absolute top-0 right-0 w-[400px] h-full bg-airbnb-green/5 blur-[80px] pointer-events-none" />

        <div className="relative max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-airbnb-green">Accès Privilégié</span>
              <div className="w-1 h-1 rounded-full bg-airbnb-gold" />
            </div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight leading-tight mb-2 text-slate-900">
              Votre <span className="text-airbnb-green">sélection</span> unique.
            </h1>
            <p className="text-slate-400 text-sm font-bold">
              {user ? `Bienvenue, ${user.name || "Étudiant"}. Les meilleures opportunités CoEtudiant.` : "Découvrez les meilleurs logements étudiants près de votre faculté."}
            </p>
          </div>

          {/* QUICK DASHBOARD STATS */}
          <div className="flex items-center gap-3">
            <div
              onClick={() => navigate('/favoris')}
              className="group flex flex-col items-center justify-center w-28 h-20 bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-lg hover:border-rose-100 hover:shadow-rose-900/5 hover:-translate-y-1 transition-all cursor-pointer"
            >
              <Heart className="w-4 h-4 text-rose-400 mb-1 group-hover:scale-110 transition-transform" />
              <span className="text-xl font-black">{favoritedIds.size}</span>
              <span className="text-[9px] font-black uppercase text-slate-300 tracking-wider">Favoris</span>
            </div>

            <div
              onClick={() => navigate('/visites')}
              className="group flex flex-col items-center justify-center w-28 h-20 bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-lg hover:border-airbnb-light/20 hover:shadow-airbnb-green/5 hover:-translate-y-1 transition-all cursor-pointer"
            >
              <Calendar className="w-4 h-4 text-airbnb-green mb-1 group-hover:scale-110 transition-transform" />
              <span className="text-xl font-black">{visitCount}</span>
              <span className="text-[9px] font-black uppercase text-slate-300 tracking-wider">Visites</span>
            </div>

            <div className="hidden lg:flex flex-col items-center justify-center w-28 h-20 bg-airbnb-green text-white rounded-2xl shadow-xl shadow-airbnb-green/20 transition-all border border-airbnb-dark">
              <Layers className="w-4 h-4 mb-1 text-airbnb-gold" />
              <span className="text-xl font-black">{properties.length}</span>
              <span className="text-[9px] font-black uppercase text-airbnb-light tracking-wider">Maisons</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 pt-10 pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8">
            <h3 className="text-xl font-black text-gray-900 mb-6">Annonces Recommandées</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-10">
              {loading ? (
            [...Array(8)].map((_, i) => (
              <div key={i} className="animate-pulse space-y-4">
                <div className="aspect-[3/4] bg-slate-100 rounded-3xl" />
              </div>
            ))
          ) : (
            properties.map((p) => {
              const displayScore = getDisplayScore(p.matchScore);
              const isFavorited = favoritedIds.has(p._id);

              return (
                <div
                  key={p._id}
                  className="group cursor-pointer relative"
                  onClick={() => navigate(`/property/${p._id}`)}
                >
                  {/* BRAND CARD */}
                  <div className="relative aspect-[3/4] mb-4 overflow-hidden rounded-t-[2.5rem] rounded-bl-[2.5rem] rounded-br-[0.75rem] bg-slate-100 shadow-sm group-hover:shadow-2xl group-hover:shadow-airbnb-green/10 transition-all duration-500">
                    <img
                      src={p.images?.[0] || "/placeholder.jpg"}
                      alt={p.titre}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      onError={(e) => { e.currentTarget.src = "/placeholder.jpg"; }}
                    />

                    {displayScore > 0 && (
                      <div className="absolute top-3 left-3 px-2 py-1 bg-white/95 backdrop-blur rounded-xl shadow-sm border border-slate-100 flex items-center gap-1">
                        <TrendingUp className="w-3 h-3 text-airbnb-gold" />
                        <span className="text-[10px] font-black text-slate-900">{displayScore}% Match</span>
                      </div>
                    )}

                    <button
                      onClick={e => toggleFavorite(p._id, e)}
                      className={`absolute top-3 right-3 p-2.5 rounded-xl backdrop-blur-md transition-all duration-300 shadow-sm ${isFavorited
                        ? "bg-rose-500 text-white shadow-lg shadow-rose-200"
                        : "bg-white/90 text-slate-300 hover:text-rose-500"
                        }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${isFavorited ? "fill-current" : ""}`} />
                    </button>

                    <div className="absolute bottom-4 left-4 right-4 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                      <button className="w-full py-2.5 bg-airbnb-green text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 border border-airbnb-dark shadow-xl">
                        Voir Details
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  <div className="px-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <p className="text-[9px] font-black uppercase text-airbnb-light tracking-wider">{p.type}</p>
                      <div className="flex items-center gap-1 text-[10px] font-bold text-slate-500">
                        <MapPin className="w-2.5 h-2.5 text-airbnb-gold" />
                        {p.adresse.ville}
                      </div>
                    </div>

                    <h3 className="text-base font-bold text-slate-900 leading-tight line-clamp-1 group-hover:text-airbnb-green transition-colors">
                      {p.titre}
                    </h3>

                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        <BedDouble className="w-3.5 h-3.5 text-slate-200" /> 2
                        <span className="mx-0.5">•</span>
                        <Bath className="w-3.5 h-3.5 text-slate-200" /> 1
                      </div>
                      <p className="text-lg font-black text-slate-900 tracking-tighter">
                        {p.prix.toLocaleString()} <span className="text-[9px] text-slate-400 font-medium ml-0.5">DT</span>
                      </p>
                    </div>
                  </div>
                </div>
              );
            })
          )}
            </div>
          </div>

          {/* QUICK ACTIONS & HELP - Slim Sidebar */}
          <div className="lg:col-span-4 space-y-8">
            <div className="bg-airbnb-dark text-white rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden group">
              <div className="absolute -right-10 -bottom-10 opacity-20 rotate-12 group-hover:rotate-0 transition-transform duration-700">
                <Sparkles size={160} className="text-airbnb-gold" />
              </div>
              <h3 className="text-2xl font-black mb-6 relative z-10">Gestion Rapide</h3>
              <div className="space-y-4 relative z-10">
                {[
                  { label: 'Mes Favoris', icon: Heart, path: '/favoris' },
                  { label: 'Mes Visites', icon: Calendar, path: '/visites' },
                  { label: 'Mon Profil', icon: UserCircle, path: '/profile' }
                ].map((action, i) => (
                  <button
                    key={i}
                    onClick={() => navigate(action.path)}
                    className="w-full flex items-center justify-between p-4 bg-white/10 hover:bg-white/20 rounded-2xl transition-all group/btn border border-white/5"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-white/10 rounded-xl text-airbnb-gold">
                        <action.icon size={18} />
                      </div>
                      <span className="font-bold text-sm tracking-tight">{action.label}</span>
                    </div>
                    <ArrowRight size={16} className="opacity-0 group-hover/btn:opacity-100 group-hover/btn:translate-x-1 transition-all" />
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-emerald-50 rounded-[2rem] p-8 border border-airbnb-gold/10">
              <h4 className="text-lg font-black text-gray-900 mb-2">Besoin d'aide ?</h4>
              <p className="text-sm text-gray-500 font-medium mb-6">Notre équipe support est disponible 24/7 pour vous accompagner.</p>
              <button className="w-full py-3.5 bg-white border border-gray-200 text-airbnb-green font-black rounded-2xl hover:border-airbnb-green transition-all text-xs uppercase tracking-widest shadow-sm">
                Contacter le support
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Heart,
  ArrowLeft,
  ChevronRight,
  MapPin,
} from "lucide-react";
import axios from "axios";
import { useTheme } from "../Contexts/ThemeContext.tsx";

interface Property {
  _id: string;
  titre: string;
  prix: number;
  images: string[];
  adresse: { ville: string };
  type: string;
}

export default function Favoris() {
  const navigate = useNavigate();
  const { t } = useTheme();
  const [favorites, setFavorites] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFavorites();
  }, []);

  const fetchFavorites = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return navigate("/login");
      const res = await axios.get("http://localhost:3500/api/favorites", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFavorites(res.data.data || []);
    } finally {
      setLoading(false);
    }
  };

  const removeFavorite = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const token = localStorage.getItem("token");
    await axios.delete(`http://localhost:3500/api/favorites/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    setFavorites(prev => prev.filter(p => p._id !== id));
  };

  return (
    <div className="min-h-screen bg-[#FDFDFD] text-slate-900 font-sans selection:bg-airbnb-green/10">
      <div className="max-w-7xl mx-auto px-6 pt-10 pb-6 border-b border-slate-100 bg-white">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-1 text-[10px] font-black text-airbnb-green hover:text-airbnb-dark mb-4 transition-all uppercase tracking-[0.2em]"
        >
          <ArrowLeft className="w-3 h-3" /> {t.back}
        </button>

        <div className="flex items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-black tracking-tight mb-1">
              Vos <span className="text-rose-500">favoris</span>.
            </h1>
            <p className="text-sm text-slate-400 font-bold">
              Sélection CoEtudiant exclusive.
            </p>
          </div>
          <div className="hidden sm:block px-4 py-2 bg-slate-50 border border-slate-100 rounded-2xl">
            <span className="text-xl font-black text-rose-500">{favorites.length}</span>
            <span className="text-[9px] font-black uppercase text-slate-300 ml-2">Items</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 pt-10 pb-24">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="aspect-[3/4] bg-slate-100 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : favorites.length === 0 ? (
          <div className="py-20 text-center">
            <Heart className="w-12 h-12 text-slate-100 mx-auto mb-4" />
            <h3 className="text-xl font-bold">Liste vide.</h3>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10">
            {favorites.map((p) => (
              <div
                key={p._id}
                className="group cursor-pointer"
                onClick={() => navigate(`/property/${p._id}`)}
              >
                <div className="relative aspect-[3/4] mb-4 overflow-hidden rounded-t-[2.5rem] rounded-bl-[2.5rem] rounded-br-[0.75rem] border border-slate-50">
                  <img src={p.images?.[0] || "/placeholder.jpg"} className="w-full h-full object-cover transition-all" alt="" />
                  <button
                    onClick={e => removeFavorite(p._id, e)}
                    className="absolute top-3 right-3 p-2.5 bg-rose-500 text-white rounded-xl shadow-lg"
                  >
                    <Heart className="w-3.5 h-3.5 fill-white" />
                  </button>
                </div>

                <div className="px-1 space-y-1">
                  <div className="flex justify-between items-center text-[9px] font-black uppercase text-slate-400">
                    <p className="text-airbnb-green">{p.type}</p>
                    <div className="flex items-center gap-1 text-airbnb-gold">
                      <MapPin className="w-2.5 h-2.5" />
                      {p.adresse.ville}
                    </div>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 truncate">{p.titre}</h3>
                  <p className="text-lg font-black text-slate-900">{p.prix.toLocaleString()} <span className="text-[9px] text-slate-400 font-medium">DT</span></p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

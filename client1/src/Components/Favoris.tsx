import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Heart,
  MapPin,
  BedDouble,
  Bath,
  Maximize,
  Trash2,
  ArrowLeft
} from "lucide-react";
import axios from "axios";
import Swal from "sweetalert2";
import { useTheme } from "../Contexts/ThemeContext.tsx";

interface Property {
  _id: string;
  titre: string;
  prix: number;
  surface: number;
  nombreChambres: number;
  nombreSallesDeBain: number;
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
    fetchFavorites();
  }, []);

  const removeFavorite = async (id: string, titre: string) => {
    const confirm = await Swal.fire({
      title: t.removeFavoriteConfirm,
      text: titre,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#EF4444"
    });

    if (!confirm.isConfirmed) return;

    const token = localStorage.getItem("token");
    await axios.delete(
      `http://localhost:3500/api/favorites/${id}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    setFavorites(prev => prev.filter(p => p._id !== id));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-rose-50/40 to-sky-50/40">
      <div className="max-w-7xl mx-auto px-6 py-10">

        {/* HEADER */}
        <div className="mb-14">
          <button
            onClick={() => navigate("/student/dashboard")}
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 mb-6"
          >
            <ArrowLeft className="w-4 h-4" /> {t.back}
          </button>

          <div className="flex items-center gap-5">
            <div className="w-14 h-14 rounded-3xl bg-gradient-to-br from-rose-400 to-pink-500 flex items-center justify-center shadow-lg">
              <Heart className="w-7 h-7 text-white fill-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-gray-900">
                {t.favorites}
              </h1>
              <p className="text-gray-500 mt-1">
                {t.yourFavoriteHomes}
              </p>
            </div>
          </div>
        </div>

        {/* LOADING */}
        {loading && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-[380px] rounded-3xl bg-white/60 backdrop-blur animate-pulse shadow-sm" />
            ))}
          </div>
        )}

        {/* EMPTY */}
        {!loading && favorites.length === 0 && (
          <div className="text-center py-24">
            <Heart className="w-16 h-16 mx-auto text-rose-400 mb-6" />
            <h3 className="text-2xl font-semibold text-gray-800">
              {t.noRequests}
            </h3>
            <p className="text-gray-500 mt-2 max-w-md mx-auto">
              {t.noFavoritesDesc}
            </p>
          </div>
        )}

        {/* GRID */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {favorites.map(p => (
            <div
              key={p._id}
              className="group bg-white/70 backdrop-blur-xl rounded-[2.5rem] border border-white hover:border-rose-300 shadow-sm hover:shadow-xl transition-all duration-500 overflow-hidden"
            >
              {/* IMAGE */}
              <div
                onClick={() => navigate(`/property/${p._id}`)}
                className="relative h-56 cursor-pointer overflow-hidden"
              >
                <img
                  src={p.images?.[0]}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-700"
                />

                {/* REMOVE */}
                <button
                  onClick={e => {
                    e.stopPropagation();
                    removeFavorite(p._id, p.titre);
                  }}
                  className="absolute top-4 right-4 p-2.5 rounded-full bg-white/90 text-rose-500 hover:bg-rose-50 shadow"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                {/* TYPE */}
                <span className="absolute bottom-4 left-4 px-4 py-1 text-xs font-semibold bg-white/90 text-gray-800 rounded-full">
                  {p.type}
                </span>
              </div>

              {/* CONTENT */}
              <div
                className="p-6 cursor-pointer"
                onClick={() => navigate(`/property/${p._id}`)}
              >
                <div className="text-2xl font-bold text-gray-900 mb-1">
                  {p.prix} DT
                  <span className="text-sm font-medium text-gray-500">
                    {" "} {t.month}
                  </span>
                </div>

                <h3 className="text-lg font-semibold text-gray-800 mb-2 line-clamp-1">
                  {p.titre}
                </h3>

                <div className="flex items-center text-sm text-gray-500 mb-5">
                  <MapPin className="w-4 h-4 mr-1" />
                  {p.adresse.ville}
                </div>

                <div className="flex justify-between text-sm text-gray-600">
                  <span className="flex items-center gap-1">
                    <Maximize className="w-4 h-4" /> {p.surface} m²
                  </span>
                  <span className="flex items-center gap-1">
                    <BedDouble className="w-4 h-4" /> {p.nombreChambres}
                  </span>
                  <span className="flex items-center gap-1">
                    <Bath className="w-4 h-4" /> {p.nombreSallesDeBain}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}

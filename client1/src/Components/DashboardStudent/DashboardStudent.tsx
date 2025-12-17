import React, { useEffect, useState } from "react";
import {
  Search,
  MapPin,
  BedDouble,
  Maximize,
  Bath,
  Heart,
  Sparkles,
  CheckCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

interface Property {
  _id: string;
  titre: string;
  description: string;
  prix: number;
  surface: number;
  nombreChambres: number;
  nombreSallesDeBain: number;
  images: string[];
  adresse: {
    ville: string;
  };
  type: string;
  matchScore?: number;
  matchReasons?: string[];
}

export default function DashboardStudent() {
  const navigate = useNavigate();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [favoritedIds, setFavoritedIds] = useState<Set<string>>(new Set());
  const [favoriteFeedback, setFavoriteFeedback] = useState<{
    [key: string]: "added" | "removed" | null;
  }>({});

  useEffect(() => {
    fetchSmartProperties();
    loadUserFavorites();
  }, []);

  const fetchSmartProperties = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      if (!token) return navigate("/login");

      const res = await axios.get("http://localhost:3500/api/search/smart", {
        headers: { Authorization: `Bearer ${token}` },
      });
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
        const ids = res.data.data.map((p: any) => p._id);
        setFavoritedIds(new Set(ids));
      }
    } catch (err) {
      console.error("Erreur chargement favoris :", err);
    }
  };

  const toggleFavorite = async (homeId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Empêche la navigation vers les détails

    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    const wasFavorited = favoritedIds.has(homeId);

    // Mise à jour optimiste
    setFavoritedIds((prev) => {
      const newSet = new Set(prev);
      if (wasFavorited) newSet.delete(homeId);
      else newSet.add(homeId);
      return newSet;
    });

    setFavoriteFeedback((prev) => ({
      ...prev,
      [homeId]: wasFavorited ? "removed" : "added",
    }));

    // Effacer le feedback après 2s
    setTimeout(() => {
      setFavoriteFeedback((prev) => ({ ...prev, [homeId]: null }));
    }, 2000);

    try {
      if (wasFavorited) {
        // Route DELETE correcte
        await axios.delete(`http://localhost:3500/api/favorites/${homeId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
      } else {
        // Route POST correcte (body vide)
        await axios.post(
          `http://localhost:3500/api/favorites/${homeId}`,
          {},
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
      }
    } catch (err: any) {
      console.error("Erreur API favoris :", err);

      // Rollback en cas d'erreur
      setFavoritedIds((prev) => {
        const newSet = new Set(prev);
        if (wasFavorited) newSet.add(homeId);
        else newSet.delete(homeId);
        return newSet;
      });

      alert("Erreur lors de la mise à jour des favoris.");
    }
  };

  const getDisplayScore = (score?: number): number => {
    if (typeof score !== "number" || isNaN(score)) return 0;
    return Math.min(Math.round(score), 100);
  };

  const handlePropertyClick = (id: string) => {
    navigate(`/property/${id}`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="pt-16 pb-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gray-100 text-gray-700 text-sm font-medium mb-8">
              <Sparkles className="w-4 h-4" />
              Recommandations personnalisées
            </div>

            <h1 className="text-4xl md:text-5xl font-light text-gray-900 leading-tight">
              Trouvez votre logement étudiant
              <span className="block font-normal text-gray-700 mt-2">
                en toute sérénité
              </span>
            </h1>

            <p className="mt-6 text-lg text-gray-600 max-w-2xl mx-auto">
              Des suggestions adaptées à votre budget, votre campus et vos préférences.
            </p>
          </div>
        </div>
      </div>

      {/* Liste des propriétés */}
      <div className="max-w-7xl mx-auto px-6 pb-20">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 animate-pulse"
              >
                <div className="h-64 bg-gray-200" />
                <div className="p-6 space-y-4">
                  <div className="h-8 bg-gray-200 rounded w-32" />
                  <div className="h-5 bg-gray-200 rounded w-full" />
                  <div className="h-5 bg-gray-200 rounded w-4/5" />
                </div>
              </div>
            ))}
          </div>
        ) : properties.length === 0 ? (
          <div className="text-center py-32">
            <div className="w-20 h-20 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-6">
              <MapPin className="w-10 h-10 text-gray-300" />
            </div>
            <h3 className="text-2xl font-medium text-gray-800 mb-3">
              Aucune propriété trouvée
            </h3>
            <p className="text-gray-600">Modifiez vos critères pour voir plus de résultats.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {properties.map((property) => {
              const displayScore = getDisplayScore(property.matchScore);
              const isFavorited = favoritedIds.has(property._id);

              return (
                <div
                  key={property._id}
                  className="group bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-lg hover:border-gray-300 transition-all duration-300 cursor-pointer relative"
                  onClick={() => handlePropertyClick(property._id)}
                >
                  {/* Image */}
                  <div className="relative h-64 overflow-hidden bg-gray-100">
                    <img
                      src={property.images?.[0] || "/placeholder.jpg"}
                      alt={property.titre}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      onError={(e) => {
                        e.currentTarget.src = "/placeholder.jpg";
                      }}
                    />

                    {/* Score de recommandation */}
                    {displayScore > 0 && (
                      <div className="absolute top-4 left-4 bg-white/95 backdrop-blur px-3 py-1.5 rounded-lg text-sm font-semibold text-gray-800 flex items-center gap-1.5 shadow-sm">
                        <Sparkles className="w-4 h-4 text-amber-500" />
                        {displayScore}% recommandé
                      </div>
                    )}

                    {/* Bouton Favori */}
                    <button
                      onClick={(e) => toggleFavorite(property._id, e)}
                      className="absolute top-4 right-4 bg-white/95 backdrop-blur p-2.5 rounded-lg hover:bg-white hover:scale-110 transition-all shadow-md"
                    >
                      <Heart
                        className={`w-5 h-5 transition-all duration-300 ${
                          isFavorited
                            ? "fill-rose-500 text-rose-500"
                            : "text-gray-700 hover:text-rose-500"
                        }`}
                      />
                    </button>
                  </div>

                  {/* Contenu */}
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <div className="text-2xl font-bold text-gray-900">
                          {property.prix.toLocaleString()} DT
                        </div>
                        <div className="text-sm text-gray-500">/ mois</div>
                      </div>
                    </div>

                    <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                      {property.titre}
                    </h3>

                    <div className="flex items-center text-gray-600 mb-4">
                      <MapPin className="w-4 h-4 mr-1.5 flex-shrink-0" />
                      <span className="text-sm">{property.adresse.ville}</span>
                    </div>

                    <div className="flex gap-6 text-gray-700 text-sm">
                      <div className="flex items-center gap-2">
                        <Maximize className="w-4 h-4 text-gray-500" />
                        {property.surface} m²
                      </div>
                      <div className="flex items-center gap-2">
                        <BedDouble className="w-4 h-4 text-gray-500" />
                        {property.nombreChambres} ch.
                      </div>
                      <div className="flex items-center gap-2">
                        <Bath className="w-4 h-4 text-gray-500" />
                        {property.nombreSallesDeBain} sdb
                      </div>
                    </div>

                    {/* Raisons du match */}
                    {property.matchReasons && property.matchReasons.length > 0 && (
                      <div className="mt-5 pt-5 border-t border-gray-100 space-y-2">
                        {property.matchReasons.slice(0, 2).map((reason, i) => (
                          <div key={i} className="flex items-start gap-2 text-sm text-gray-600">
                            <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                            <span>{reason}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Feedback favori */}
                  {favoriteFeedback[property._id] && (
                    <div className="absolute inset-x-0 bottom-0 bg-black/90 text-white text-center py-3 text-sm font-medium">
                      {favoriteFeedback[property._id] === "added"
                        ? "❤️ Ajouté aux favoris"
                        : "💔 Retiré des favoris"}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
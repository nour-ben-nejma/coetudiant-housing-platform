import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Maximize,
  BedDouble,
  Bath,
  Heart,
  Calendar,
  Send,
  User,
  Mail,
} from 'lucide-react';
import axios from 'axios';
import Swal from 'sweetalert2';

interface Property {
  _id: string;
  titre: string;
  description: string;
  prix?: number;
  surface: number;
  nombreChambres: number;
  nombreSallesDeBain: number;
  nombrePieces: number;
  images: string[];
  adresse?: {
    rue?: string;
    ville?: string;
    codePostal?: string;
  };
  type: string;
  equipements?: string[];
  proprietaireId?: {
    nom: string;
    prenom: string;
    email: string;
  };
}

export default function PropertyDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [showVisitModal, setShowVisitModal] = useState(false);
  const [visitDate, setVisitDate] = useState('');
  const [visitMessage, setVisitMessage] = useState('');
  const [isFavorited, setIsFavorited] = useState(false);

  useEffect(() => {
    if (id) {
      fetchPropertyDetails();
      checkIfFavorited();
    }
  }, [id]);

  const fetchPropertyDetails = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:3500/home/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProperty(response.data);
    } catch (error: any) {
      console.error('Erreur chargement propriété:', error);
      Swal.fire({
        icon: 'error',
        title: 'Erreur',
        text: error.response?.data?.message || 'Impossible de charger les détails',
      });
    } finally {
      setLoading(false);
    }
  };

  const checkIfFavorited = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `http://localhost:3500/api/favorites/check/${id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setIsFavorited(response.data.isFavorited);
    } catch (error) {
      console.error('Erreur vérification favori:', error);
    }
  };

  const toggleFavorite = async () => {
    try {
      const token = localStorage.getItem('token');
      if (isFavorited) {
        await axios.delete(`http://localhost:3500/api/favorites/remove/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setIsFavorited(false);
        Swal.fire({
          icon: 'success',
          title: 'Retiré des favoris',
          toast: true,
          position: 'top-end',
          timer: 2000,
          showConfirmButton: false,
        });
      } else {
        await axios.post(
          `http://localhost:3500/api/favorites/add/${id}`,
          {},
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setIsFavorited(true);
        Swal.fire({
          icon: 'success',
          title: 'Ajouté aux favoris ♥',
          toast: true,
          position: 'top-end',
          timer: 2000,
          showConfirmButton: false,
        });
      }
    } catch (error: any) {
      Swal.fire({
        icon: 'error',
        title: 'Erreur',
        text: error.response?.data?.message || 'Action impossible',
      });
    }
  };

  const handleVisitRequest = async () => {
    if (!visitDate) {
      Swal.fire('Attention', 'Veuillez sélectionner une date et une heure', 'warning');
      return;
    }

    const selectedDate = new Date(visitDate);
    const now = new Date();
    if (selectedDate <= now) {
      Swal.fire('Attention', 'La date de visite doit être dans le futur', 'warning');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.post(
        'http://localhost:3500/api/visits/request',
        {
          homeId: id,
          requestedDate: visitDate,
          studentMessage: visitMessage.trim(),
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      Swal.fire({
        icon: 'success',
        title: 'Demande envoyée !',
        text: 'Le propriétaire vous répondra très bientôt',
        timer: 3000,
        showConfirmButton: false,
      });

      setShowVisitModal(false);
      setVisitDate('');
      setVisitMessage('');
    } catch (error: any) {
      Swal.fire({
        icon: 'error',
        title: 'Erreur',
        text: error.response?.data?.message || "Impossible d'envoyer la demande",
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50/20 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement du logement...</p>
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50/20 flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl text-gray-600 mb-6">Logement non trouvé</p>
          <button
            onClick={() => navigate('/student/dashboard')}
            className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition"
          >
            Retour au tableau de bord
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50/20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors group"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span className="font-medium">Retour</span>
        </button>

        {/* Main Image */}
        <div className="relative h-96 rounded-3xl overflow-hidden mb-8 shadow-2xl">
          <img
            src={property.images?.[0] || 'https://via.placeholder.com/1200x600?text=Logement'}
            alt={property.titre}
            className="w-full h-full object-cover"
          />
          <button
            onClick={toggleFavorite}
            className="absolute top-4 right-4 p-3 bg-white/95 backdrop-blur-md rounded-xl hover:scale-110 transition-all shadow-lg"
          >
            <Heart
              className={`w-6 h-6 transition-colors ${
                isFavorited ? 'text-red-500 fill-red-500' : 'text-gray-600'
              }`}
            />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Title & Price */}
            <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-lg border border-gray-200/50">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">{property.titre}</h1>
                  <div className="flex items-center text-gray-600">
                    <MapPin className="w-5 h-5 mr-2 flex-shrink-0" />
                    <span>
                      {[property.adresse?.rue, property.adresse?.ville, property.adresse?.codePostal]
                        .filter(Boolean)
                        .join(', ') || 'Adresse non renseignée'}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-blue-600">
                    {property.prix != null
                      ? `${property.prix.toLocaleString()} DT`
                      : 'Prix sur demande'}
                  </div>
                  <div className="text-sm text-gray-500">par mois</div>
                </div>
              </div>

              {/* Stats */}
              <div className="flex flex-wrap gap-6 pt-4 border-t border-gray-200">
                <div className="flex items-center gap-2">
                  <Maximize className="w-5 h-5 text-gray-400" />
                  <span className="font-medium">{property.surface} m²</span>
                </div>
                <div className="flex items-center gap-2">
                  <BedDouble className="w-5 h-5 text-gray-400" />
                  <span className="font-medium">
                    {property.nombreChambres} chambre{property.nombreChambres > 1 ? 's' : ''}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Bath className="w-5 h-5 text-gray-400" />
                  <span className="font-medium">
                    {property.nombreSallesDeBain} salle{property.nombreSallesDeBain > 1 ? 's' : ''} de bain
                  </span>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-lg border border-gray-200/50">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Description</h2>
              <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                {property.description || 'Aucune description disponible.'}
              </p>
            </div>

            {/* Équipements */}
            {property.equipements && property.equipements.length > 0 && (
              <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-lg border border-gray-200/50">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Équipements</h2>
                <div className="flex flex-wrap gap-3">
                  {property.equipements.map((eq, idx) => (
                    <span
                      key={idx}
                      className="px-4 py-2 bg-blue-50 text-blue-700 rounded-xl text-sm font-medium border border-blue-200"
                    >
                      {eq}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Visit Request */}
            <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-lg border border-gray-200/50 sticky top-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Intéressé ?</h3>
              <button
                onClick={() => setShowVisitModal(true)}
                className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg shadow-blue-500/30 flex items-center justify-center gap-2"
              >
                <Calendar className="w-5 h-5" />
                Demander une visite
              </button>
            </div>

            {/* Owner Info */}
            {property.proprietaireId && (
              <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-lg border border-gray-200/50">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Propriétaire</h3>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <User className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {property.proprietaireId.prenom} {property.proprietaireId.nom}
                      </p>
                      <p className="text-sm text-gray-500">Propriétaire</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Mail className="w-5 h-5 text-gray-400" />
                    <a
                      href={`mailto:${property.proprietaireId.email}`}
                      className="text-sm text-blue-600 hover:underline"
                    >
                      {property.proprietaireId.email}
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Visit Request Modal */}
      {showVisitModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Demander une visite</h2>
            <div className="space-y-5 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date et heure souhaitées
                </label>
                <input
                  type="datetime-local"
                  value={visitDate}
                  onChange={(e) => setVisitDate(e.target.value)}
                  min={new Date().toISOString().slice(0, 16)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Message au propriétaire (optionnel)
                </label>
                <textarea
                  value={visitMessage}
                  onChange={(e) => setVisitMessage(e.target.value)}
                  placeholder="Exemple : Bonjour, je suis étudiant et je cherche un logement pour septembre..."
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                />
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowVisitModal(false);
                  setVisitDate('');
                  setVisitMessage('');
                }}
                className="flex-1 py-3 border border-gray-300 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={handleVisitRequest}
                className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                Envoyer la demande
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
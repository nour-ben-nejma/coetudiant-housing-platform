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
  Mail,
  Layers,
  Send,
  User,
  Sparkles,
  Home,
  Edit
} from 'lucide-react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { useTheme } from '../Contexts/ThemeContext.tsx';
import ImageSlider from './Shared/ImageSlider.tsx';

interface Property {
  _id: string;
  titre: string;
  description: string;
  prix?: number;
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
  const { t } = useTheme();

  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [showVisitModal, setShowVisitModal] = useState(false);
  const [visitDate, setVisitDate] = useState('');
  const [visitMessage, setVisitMessage] = useState('');
  const [isFavorited, setIsFavorited] = useState(false);

  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;
  const isOwner = user?.role === 'Proprietaire' || user?.role === 'Propriétaire';

  useEffect(() => {
    if (id) {
      fetchPropertyDetails();
      checkIfFavorited();
    }
  }, [id]);

  const fetchPropertyDetails = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const response = await axios.get(`http://localhost:3500/home/${id}`, {
        headers: headers,
      });
      // The backend returns the object directly in public mode or {success, home} in some versions
      const data = response.data.home || response.data;
      setProperty(data);
    } catch (error: any) {
      console.error('Erreur chargement propriété:', error);
      Swal.fire({
        icon: 'error',
        title: 'Erreur',
        text: error.response?.data?.message || t.loadingProperty,
      });
    } finally {
      setLoading(false);
    }
  };

  const checkIfFavorited = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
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
        await axios.delete(`http://localhost:3500/api/favorites/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setIsFavorited(false);
        Swal.fire({
          icon: 'success',
          title: t.removedFromFavorites,
          toast: true,
          position: 'top-end',
          timer: 2000,
          showConfirmButton: false,
        });
      } else {
        await axios.post(
          `http://localhost:3500/api/favorites/${id}`,
          {},
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setIsFavorited(true);
        Swal.fire({
          icon: 'success',
          title: t.addedToFavorites,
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
      Swal.fire('Attention', t.selectDateWarning || 'Sélectionnez une date', 'warning');
      return;
    }

    const selectedDate = new Date(visitDate);
    const now = new Date();
    if (selectedDate <= now) {
      Swal.fire('Attention', t.futureDateWarning || 'La date doit être future', 'warning');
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
        title: t.requestSentTitle || 'Demande envoyée',
        text: t.requestSentText || 'Le propriétaire vous contactera bientôt',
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
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-airbnb-green border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">{t.loadingProperty}</p>
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-20 text-center">
        <p className="text-xl text-gray-600 mb-8">{t.propertyNotFound}</p>
        <button
          onClick={() => navigate(-1)}
          className="px-8 py-3 bg-airbnb-green text-white rounded-2xl hover:bg-airbnb-dark transition-all font-bold shadow-lg"
        >
          {t.backToDashboard || 'Retour'}
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Navbar space filler */}
      <div className="h-16 sm:h-20"></div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-20">
        {/* Navigation & Actions */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-500 hover:text-airbnb-green transition-colors font-semibold"
          >
            <ArrowLeft size={20} />
            {t.back}
          </button>
          <div className="flex gap-4">
            <button
              onClick={toggleFavorite}
              className={`p-3 rounded-2xl border transition-all ${isFavorited ? 'bg-rose-50 border-rose-100 text-rose-500 shadow-sm' : 'bg-white border-gray-100 text-gray-400 hover:border-airbnb-green/20'
                }`}
            >
              <Heart size={22} className={isFavorited ? 'fill-current' : ''} />
            </button>
          </div>
        </div>

        {/* Hero Section - Slimer dimensions */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
          <div className="lg:col-span-8 space-y-6">
            {/* Dynamic Image Slider */}
            <ImageSlider images={property.images} />

            {/* Header Info */}
            <div>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end justify-between mb-4 sm:mb-6">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-black text-gray-900 leading-tight mb-2">
                    {property.titre}
                  </h1>
                  <div className="flex items-center gap-2 text-gray-500 font-medium">
                    <MapPin size={16} className="text-airbnb-gold" />
                    <span>{property.adresse?.rue}, {property.adresse?.ville}</span>
                  </div>
                </div>
                <div className="text-left md:text-right">
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-black text-airbnb-green">{property.prix}</span>
                    <span className="text-lg font-bold text-airbnb-green">DT</span>
                  </div>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">{t.perMonth || 'PAR MOIS'}</p>
                </div>
              </div>

              {/* Main Features - Slimer boxes */}
              <div className="grid grid-cols-3 gap-4 py-6 border-y border-gray-100 mb-8">
                <div className="flex flex-col items-center gap-1 group">
                  <div className="p-3 bg-emerald-50 rounded-2xl text-airbnb-green transition-transform group-hover:scale-105 border border-airbnb-gold/5">
                    <Layers size={22} />
                  </div>
                  <span className="text-xs font-bold text-gray-900 mt-2 uppercase tracking-wider">{property.type}</span>
                </div>
                {/* Could add more stats here like area or rooms if available in property object */}
                <div className="flex flex-col items-center gap-1 group">
                  <div className="p-3 bg-emerald-50 rounded-2xl text-airbnb-green transition-transform group-hover:scale-105 border border-airbnb-gold/5">
                    <Sparkles size={22} className="text-airbnb-gold" />
                  </div>
                  <span className="text-xs font-bold text-gray-900 mt-2 uppercase tracking-wider">Premium</span>
                </div>
                <div className="flex flex-col items-center gap-1 group">
                  <div className="p-3 bg-emerald-50 rounded-2xl text-airbnb-green transition-transform group-hover:scale-105 border border-airbnb-gold/5">
                    <BedDouble size={22} />
                  </div>
                  <span className="text-xs font-bold text-gray-900 mt-2 uppercase tracking-wider">Meublé</span>
                </div>
              </div>

              {/* Description */}
              <div className="mb-10">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Description</h3>
                <p className="text-gray-600 leading-relaxed text-sm lg:text-base whitespace-pre-line">
                  {property.description}
                </p>
              </div>

              {/* Amenities */}
              {property.equipements && property.equipements.length > 0 && (
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-4">{t.equipment}</h3>
                  <div className="flex flex-wrap gap-2">
                    {property.equipements.map((eq, idx) => (
                      <span
                        key={idx}
                        className="px-4 py-2 bg-gray-50 text-gray-700 rounded-xl text-xs font-bold border border-airbnb-gold/10 hover:border-airbnb-green/20 transition-all cursor-default"
                      >
                        {eq}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar - Compact & Elegant */}
          <div className="lg:col-span-4 lg:pl-6">
            <div className="lg:sticky lg:top-24 space-y-6">
              {/* Request Card */}
              <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-2xl shadow-airbnb-green/5 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <Sparkles size={60} className="text-airbnb-gold" />
                </div>
                <h3 className="text-xl font-black text-gray-900 mb-6">{t.interested || 'Intéressé ?'}</h3>

                <div className="space-y-4 mb-8">
                  <div className="flex items-center gap-3 text-gray-600">
                    <CheckCircle className="w-5 h-5 text-airbnb-green" />
                    <span className="text-sm font-semibold">Vérifié par la plateforme</span>
                  </div>
                  <div className="flex items-center gap-3 text-gray-600">
                    <Calendar className="w-5 h-5 text-airbnb-green" />
                    <span className="text-sm font-semibold">Visites disponibles</span>
                  </div>
                </div>

                {isOwner ? (
                  <button
                    onClick={() => navigate(`/edit-house/${id}`)}
                    className="w-full py-4 bg-airbnb-gold text-white font-black rounded-2xl hover:bg-yellow-600 transition-all shadow-lg hover:shadow-yellow-600/20 flex items-center justify-center gap-3 active:scale-[0.98]"
                  >
                    <Edit size={20} />
                    Modifier cette maison
                  </button>
                ) : (
                  <button
                    onClick={() => setShowVisitModal(true)}
                    className="w-full py-4 bg-airbnb-green text-white font-black rounded-2xl hover:bg-airbnb-dark transition-all shadow-lg hover:shadow-airbnb-green/20 flex items-center justify-center gap-3 active:scale-[0.98]"
                  >
                    <Calendar size={20} />
                    {t.requestVisit || 'Demander une visite'}
                  </button>
                )}
              </div>

              {/* Owner Info - Slim */}
              {property.proprietaireId && (
                <div className="bg-gray-50/50 rounded-3xl p-6 border border-airbnb-gold/10">
                  <h4 className="text-[10px] font-black text-airbnb-gold uppercase tracking-[0.2em] mb-4">Contact Propriétaire</h4>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-airbnb-green border border-gray-100 shadow-inner">
                      <User size={24} />
                    </div>
                    <div>
                      <p className="font-bold text-gray-900">
                        {property.proprietaireId.prenom} {property.proprietaireId.nom}
                      </p>
                      <button
                        onClick={() => window.location.href = `mailto:${property.proprietaireId?.email}`}
                        className="text-xs font-bold text-airbnb-green hover:text-airbnb-dark transition-colors flex items-center gap-1 group"
                      >
                        <Mail size={12} className="group-hover:scale-110 transition-transform" />
                        {property.proprietaireId.email}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal - Modern & Slim */}
      {showVisitModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-[100] p-6 animate-fade-in">
          <div className="bg-white rounded-[2rem] p-10 max-w-md w-full shadow-2xl border border-airbnb-gold/20 scale-up-center">
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3 bg-emerald-50 rounded-2xl text-airbnb-green border border-airbnb-gold/10">
                <Calendar size={24} />
              </div>
              <h2 className="text-2xl font-black text-gray-900">Demander une visite</h2>
            </div>

            <div className="space-y-6 mb-10">
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">
                  Date et heure souhaitées
                </label>
                <div className="relative group">
                  <input
                    type="datetime-local"
                    value={visitDate}
                    onChange={(e) => setVisitDate(e.target.value)}
                    min={new Date().toISOString().slice(0, 16)}
                    className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-airbnb-green/10 focus:border-airbnb-green focus:bg-white transition-all outline-none font-bold text-gray-900"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">
                  Message (optionnel)
                </label>
                <textarea
                  value={visitMessage}
                  onChange={(e) => setVisitMessage(e.target.value)}
                  placeholder="Pourquoi ce bien vous intéresse ?"
                  rows={4}
                  className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-airbnb-green/10 focus:border-airbnb-green focus:bg-white transition-all outline-none resize-none font-medium text-gray-900"
                />
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => {
                  setShowVisitModal(false);
                  setVisitDate('');
                  setVisitMessage('');
                }}
                className="flex-1 py-4 text-gray-400 font-black text-sm hover:text-gray-600 transition-colors"
              >
                {t.cancel || 'Annuler'}
              </button>
              <button
                onClick={handleVisitRequest}
                className="flex-[2] py-4 bg-airbnb-green text-white font-black rounded-2xl hover:bg-airbnb-dark transition-all shadow-lg hover:shadow-airbnb-green/20 flex items-center justify-center gap-2 active:scale-95"
              >
                <Send size={18} />
                {t.sendVisitRequest || 'Envoyer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Add these helpful icon completions if they were missing or incorrectly used
const CheckCircle = ({ size, className }: { size?: number, className?: string }) => (
  <svg width={size || 20} height={size || 20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
    <polyline points="22 4 12 14.01 9 11.01"></polyline>
  </svg>
);
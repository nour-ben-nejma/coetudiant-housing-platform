import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import Swal from 'sweetalert2';
import {
    ArrowLeft, MapPin, BedDouble, Bath, Maximize2, Layers,
    CheckCircle, XCircle, Users, MessageSquare, Calendar, Wifi
} from 'lucide-react';

interface Property {
    _id: string;
    titre: string;
    description: string;
    prix: number;
    surface: number;
    nombrePieces: number;
    nombreChambres: number;
    nombreSallesDeBain: number;
    images: string[];
    adresse: {
        rue: string;
        ville: string;
        codePostal: string;
        pays: string;
    };
    localisation?: {
        type: string;
        coordinates: number[]; // [lng, lat]
    };
    type: string;
    equipements: string[];
    statut: 'disponible' | 'loué' | 'indisponible';
    dateCreation: string;
}

export default function HouseDetails() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [property, setProperty] = useState<Property | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // États pour le formulaire de demande de visite
    const [showVisitForm, setShowVisitForm] = useState(false);
    const [requestedDate, setRequestedDate] = useState('');
    const [studentMessage, setStudentMessage] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchProperty();
    }, [id]);

    const fetchProperty = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            const response = await axios.get(`http://localhost:3500/home/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.data.success) {
                setProperty(response.data.home);
            } else {
                setError('Propriété non trouvée');
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Erreur lors du chargement');
        } finally {
            setLoading(false);
        }
    };

    const getStatusConfig = (status: string) => {
        switch (status) {
            case 'disponible': return { bg: 'bg-emerald-500/10 text-emerald-700 border-emerald-200', icon: CheckCircle };
            case 'loué': return { bg: 'bg-blue-500/10 text-blue-700 border-blue-200', icon: Users };
            default: return { bg: 'bg-rose-500/10 text-rose-700 border-rose-200', icon: XCircle };
        }
    };

    // Fonction pour envoyer la demande de visite
    const handleRequestVisit = async () => {
        if (!requestedDate) {
            Swal.fire('Attention', 'Veuillez sélectionner une date et heure', 'warning');
            return;
        }

        const date = new Date(requestedDate);
        const now = new Date();
        if (date <= now) {
            Swal.fire('Attention', 'La date doit être dans le futur', 'warning');
            return;
        }

        setSubmitting(true);

        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(
                'http://localhost:3500/api/visits/request',
                {
                    homeId: property?._id,
                    requestedDate,
                    studentMessage: studentMessage.trim()
                },
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            if (response.data.success) {
                Swal.fire({
                    icon: 'success',
                    title: 'Demande envoyée !',
                    text: 'Le propriétaire a été notifié.',
                    timer: 3000,
                    showConfirmButton: false
                });
                setShowVisitForm(false);
                setRequestedDate('');
                setStudentMessage('');
            }
        } catch (err: any) {
            const message = err.response?.data?.message || 'Erreur lors de l\'envoi';
            Swal.fire('Erreur', message, 'error');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600">Chargement...</p>
                </div>
            </div>
        );
    }

    if (error || !property) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
                <div className="bg-white rounded-2xl shadow-lg p-8 text-center max-w-md">
                    <p className="text-lg text-rose-600 mb-4">{error || 'Logement non trouvé'}</p>
                    <button onClick={() => navigate(-1)} className="text-indigo-600 hover:text-indigo-700 font-medium">
                        ← Retour
                    </button>
                </div>
            </div>
        );
    }

    const mapCenter: [number, number] = property.localisation?.coordinates
        ? [property.localisation.coordinates[1], property.localisation.coordinates[0]]
        : [36.8065, 10.1815];

    const status = getStatusConfig(property.statut);

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-indigo-50/20">
            <div className="max-w-6xl mx-auto px-4 py-6 lg:py-8">

                {/* Bouton Retour */}
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-2 text-gray-600 hover:text-indigo-700 mb-6 transition-all text-sm"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Retour
                </button>

                {/* Hero Image compacte */}
                <div className="relative rounded-2xl overflow-hidden shadow-lg mb-8">
                    <div className="aspect-[16/9] relative">
                        <img
                            src={property.images[0] || "https://via.placeholder.com/1200x600"}
                            alt={property.titre}
                            className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"></div>
                        <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                            <h1 className="text-3xl lg:text-4xl font-bold mb-2">{property.titre}</h1>
                            <div className="flex items-center gap-2 text-lg">
                                <MapPin className="w-5 h-5" />
                                <span>{property.adresse.rue}, {property.adresse.ville}</span>
                            </div>
                        </div>

                        <div className="absolute top-4 right-4 flex flex-col items-end gap-3">
                            <div className="text-3xl font-bold text-white">
                                {property.prix.toLocaleString('fr-FR')} TND
                                <span className="text-lg font-normal opacity-90"> / mois</span>
                            </div>
                            <div className={`px-4 py-2 rounded-full ${status.bg} border flex items-center gap-2 text-sm font-medium`}>
                                <status.icon className="w-4 h-4" />
                                {property.statut === 'disponible' ? 'Disponible' : property.statut === 'loué' ? 'Loué' : 'Indisponible'}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Contenu principal */}
                    <div className="lg:col-span-2 space-y-8">

                        {/* Galerie compacte */}
                        {property.images.length > 1 && (
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900 mb-4">Galerie</h2>
                                <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
                                    {property.images.slice(1).map((img, idx) => (
                                        <div key={idx} className="group relative rounded-xl overflow-hidden shadow hover:shadow-md transition-shadow">
                                            <img
                                                src={img}
                                                alt={`Vue ${idx + 2}`}
                                                className="w-full h-40 object-cover group-hover:scale-105 transition-transform"
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Caractéristiques compactes */}
                        <div>
                            <h2 className="text-xl font-semibold text-gray-900 mb-4">Caractéristiques</h2>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {[
                                    { icon: Maximize2, value: `${property.surface} m²`, label: 'Surface' },
                                    { icon: Layers, value: property.nombrePieces, label: 'Pièces' },
                                    { icon: BedDouble, value: property.nombreChambres, label: 'Chambres' },
                                    { icon: Bath, value: property.nombreSallesDeBain, label: 'Salles de bain' },
                                ].map((item, i) => (
                                    <div key={i} className="bg-white rounded-xl p-4 text-center shadow-sm">
                                        <item.icon className="w-8 h-8 text-indigo-600 mx-auto mb-2" />
                                        <div className="text-xl font-semibold text-gray-900">{item.value}</div>
                                        <div className="text-sm text-gray-600">{item.label}</div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Description */}
                        <div>
                            <h2 className="text-xl font-semibold text-gray-900 mb-3">Description</h2>
                            <div className="bg-white rounded-xl p-6 shadow-sm">
                                <p className="text-gray-700 leading-relaxed">
                                    {property.description || 'Aucune description fournie.'}
                                </p>
                            </div>
                        </div>

                        {/* Équipements compact */}
                        {property.equipements?.length > 0 && (
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900 mb-3">Équipements</h2>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                    {property.equipements.map((eq, i) => (
                                        <div key={i} className="bg-indigo-50 rounded-lg p-3 border border-indigo-100 flex items-center gap-3">
                                            <Wifi className="w-5 h-5 text-indigo-600" />
                                            <span className="text-sm font-medium text-gray-800">{eq}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Sidebar - Demande de visite */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-2xl shadow-md p-6 sticky top-6 border border-gray-100">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Planifier une visite</h3>
                            <p className="text-sm text-gray-600 mb-6">
                                Intéressé ? Réservez une visite avec le propriétaire.
                            </p>

                            <button
                                onClick={() => setShowVisitForm(true)}
                                className="w-full py-3 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 transition-colors text-sm flex items-center justify-center gap-2"
                            >
                                <Calendar className="w-4 h-4" />
                                Demander une visite
                            </button>

                            <div className="border-t border-gray-200 pt-4 mt-4 text-sm text-gray-500 text-center">
                                Réponse rapide garantie
                            </div>
                        </div>
                    </div>
                </div>

                {/* Carte compacte */}
                {property.localisation?.coordinates && (
                    <div className="mt-8">
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">Localisation</h2>
                        <div className="h-80 rounded-2xl overflow-hidden shadow-md">
                            <MapContainer center={mapCenter} zoom={15} className="h-full w-full">
                                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                                <Marker position={mapCenter}>
                                    <Popup>{property.titre}</Popup>
                                </Marker>
                            </MapContainer>
                        </div>
                    </div>
                )}

                {/* Modal Formulaire de demande */}
                {showVisitForm && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
                            <h3 className="text-xl font-bold text-gray-900 mb-4">Demander une visite</h3>
                            <p className="text-sm text-gray-600 mb-6">
                                {property.titre} — {property.adresse.ville}
                            </p>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Date et heure souhaitée
                                    </label>
                                    <input
                                        type="datetime-local"
                                        value={requestedDate}
                                        onChange={(e) => setRequestedDate(e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                        min={new Date(Date.now() + 3600000).toISOString().slice(0, 16)}
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Message au propriétaire (optionnel)
                                    </label>
                                    <textarea
                                        value={studentMessage}
                                        onChange={(e) => setStudentMessage(e.target.value)}
                                        rows={4}
                                        placeholder="Ex: Je suis disponible en semaine après 16h..."
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
                                    />
                                </div>
                            </div>

                            <div className="flex gap-3 mt-6">
                                <button
                                    onClick={() => {
                                        setShowVisitForm(false);
                                        setRequestedDate('');
                                        setStudentMessage('');
                                    }}
                                    className="flex-1 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium"
                                    disabled={submitting}
                                >
                                    Annuler
                                </button>
                                <button
                                    onClick={handleRequestVisit}
                                    disabled={submitting}
                                    className="flex-1 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {submitting ? (
                                        'Envoi...'
                                    ) : (
                                        <>
                                            <MessageSquare className="w-4 h-4" />
                                            Envoyer
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
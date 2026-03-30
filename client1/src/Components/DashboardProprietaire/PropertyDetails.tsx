import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import Swal from 'sweetalert2';
import {
    ArrowLeft, MapPin, BedDouble, Bath, Maximize2, Layers,
    CheckCircle, XCircle, Users, MessageSquare, Calendar, Wifi, Home, Edit
} from 'lucide-react';
import ImageSlider from '../Shared/ImageSlider.tsx';

interface Property {
    _id: string;
    titre: string;
    description: string;
    prix: number;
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

    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : null;
    const isOwner = user?.role === 'Proprietaire' || user?.role === 'Propriétaire';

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
            case 'disponible': return { bg: 'bg-emerald-500/10 border-emerald-200', text: 'text-airbnb-green', icon: CheckCircle };
            case 'loué': return { bg: 'bg-airbnb-green/10 border-airbnb-green/20', text: 'text-airbnb-green', icon: Users };
            default: return { bg: 'bg-rose-500/10 border-rose-200', text: 'text-rose-700', icon: XCircle };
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

    const handleDeleteImage = async (index: number) => {
        if (!property) return;

        const result = await Swal.fire({
            title: 'Supprimer cette image ?',
            text: "Cette action sera enregistrée après confirmation.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Oui, supprimer !',
            cancelButtonText: 'Annuler'
        });

        if (result.isConfirmed) {
            try {
                const newImages = property.images.filter((_, i) => i !== index);
                const token = localStorage.getItem('token');

                await axios.patch(`http://localhost:3500/home/${property._id}`,
                    { images: newImages },
                    { headers: { Authorization: `Bearer ${token}` } }
                );

                setProperty({ ...property, images: newImages });

                Swal.fire({
                    title: 'Supprimée !',
                    text: "L'image a été retirée de la galerie.",
                    icon: 'success',
                    timer: 1500,
                    showConfirmButton: false
                });
            } catch (err) {
                Swal.fire('Erreur', "Impossible de supprimer l'image", 'error');
            }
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

                {/* Dynamic Image Slider with Deletion for Owners */}
                <div className="mb-8">
                    <ImageSlider
                        images={property.images}
                        isAdmin={true}
                        onDelete={handleDeleteImage}
                    />
                </div>

                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Contenu principal */}
                    <div className="lg:col-span-2 space-y-8">

                        {/* Header Info */}
                        <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                                <Home size={100} className="text-indigo-600" />
                            </div>
                            <h1 className="text-3xl lg:text-4xl font-black text-gray-900 mb-4">{property.titre}</h1>
                            <div className="flex items-center gap-2 text-gray-500 font-bold mb-6">
                                <MapPin className="w-5 h-5 text-indigo-400" />
                                <span>{property.adresse.rue}, {property.adresse.ville}</span>
                            </div>
                            <div className="flex items-baseline gap-2">
                                <span className="text-4xl font-black text-indigo-600">{property.prix.toLocaleString('fr-FR')}</span>
                                <span className="text-lg font-bold text-gray-400">TND / mois</span>
                            </div>
                        </div>

                        {/* Caractéristiques compactes */}
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            <div className="bg-white rounded-2xl p-6 text-center shadow-sm border border-indigo-50">
                                <Layers className="w-8 h-8 text-indigo-600 mx-auto mb-2" />
                                <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Type</div>
                                <div className="text-xl font-black text-gray-900">{property.type}</div>
                            </div>
                            <div className="bg-white rounded-2xl p-6 text-center shadow-sm border border-indigo-50">
                                <BedDouble className="w-8 h-8 text-indigo-600 mx-auto mb-2" />
                                <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Status</div>
                                <div className={`text-sm font-black uppercase tracking-wider ${status.text} flex items-center justify-center gap-2`}>
                                    <span className={`w-2 h-2 rounded-full ${status.text.replace('text-', 'bg-')}`} />
                                    {property.statut}
                                </div>
                            </div>
                            <div className="bg-white rounded-2xl p-6 text-center shadow-sm border border-indigo-50">
                                <Users className="w-8 h-8 text-indigo-600 mx-auto mb-2" />
                                <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Vérifié</div>
                                <div className="text-sm font-black text-indigo-600 uppercase">Premium</div>
                            </div>
                        </div>

                        {/* Description */}
                        <div className="space-y-4">
                            <h2 className="text-xl font-black text-gray-900 flex items-center gap-2">
                                <div className="w-1.5 h-6 bg-indigo-600 rounded-full" />
                                Description
                            </h2>
                            <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm leading-relaxed text-gray-600 font-medium italic">
                                "{property.description || 'Aucune description fournie.'}"
                            </div>
                        </div>

                        {/* Équipements */}
                        {property.equipements && property.equipements.length > 0 && (
                            <div className="space-y-4">
                                <h2 className="text-xl font-black text-gray-900 flex items-center gap-2">
                                    <div className="w-1.5 h-6 bg-indigo-600 rounded-full" />
                                    Équipements
                                </h2>
                                <div className="flex flex-wrap gap-2">
                                    {property.equipements.map((eq, i) => (
                                        <div key={i} className="bg-indigo-50/50 rounded-2xl px-6 py-3 border border-indigo-100 flex items-center gap-3 group hover:bg-indigo-600 transition-all cursor-default">
                                            <Wifi className="w-4 h-4 text-indigo-600 group-hover:text-white transition-colors" />
                                            <span className="text-sm font-black text-gray-700 group-hover:text-white transition-colors uppercase tracking-wider">{eq}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Carte compacte */}
                        {property.localisation?.coordinates && (
                            <div className="space-y-4">
                                <h2 className="text-xl font-black text-gray-900 flex items-center gap-2">
                                    <div className="w-1.5 h-6 bg-indigo-600 rounded-full" />
                                    Localisation
                                </h2>
                                <div className="h-80 rounded-[2rem] overflow-hidden shadow-xl border-4 border-white">
                                    <MapContainer center={mapCenter} zoom={15} className="h-full w-full">
                                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                                        <Marker position={mapCenter}>
                                            <Popup>{property.titre}</Popup>
                                        </Marker>
                                    </MapContainer>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Sidebar */}
                    <div className="lg:col-span-1 space-y-6">
                        <div className="bg-white rounded-3xl shadow-2xl shadow-indigo-900/5 p-8 border border-gray-100 sticky top-6">
                            <h3 className="text-xl font-black text-gray-900 mb-2">Visites & Contacts</h3>
                            <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-8 pb-4 border-b border-gray-50">
                                Gestion des demandes
                            </p>

                            <div className="space-y-4 mb-8">
                                <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-2xl border border-gray-100 group hover:border-indigo-200 transition-all">
                                    <Calendar className="w-5 h-5 text-indigo-600" />
                                    <div>
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Disponibilité</p>
                                        <p className="text-sm font-bold text-gray-900">Visites autorisées</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-2xl border border-gray-100 group hover:border-indigo-200 transition-all">
                                    <MessageSquare className="w-5 h-5 text-indigo-600" />
                                    <div>
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Réponses</p>
                                        <p className="text-sm font-bold text-gray-900">Sous 24 heures</p>
                                    </div>
                                </div>
                            </div>

                            {isOwner ? (
                                <button
                                    onClick={() => navigate(`/edit-house/${id}`)}
                                    className="w-full py-4 bg-emerald-600 text-white font-black rounded-2xl hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/20 active:scale-95 flex items-center justify-center gap-3 uppercase tracking-widest text-xs"
                                >
                                    <Edit className="w-4 h-4" />
                                    Modifier cette propriété
                                </button>
                            ) : (
                                <button
                                    onClick={() => setShowVisitForm(true)}
                                    className="w-full py-4 bg-indigo-600 text-white font-black rounded-2xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20 active:scale-95 flex items-center justify-center gap-3 uppercase tracking-widest text-xs"
                                >
                                    <Calendar className="w-4 h-4" />
                                    Demander une visite
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal Formulaire de demande */}
            {showVisitForm && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-6 animate-fade-in">
                    <div className="bg-white rounded-[2.5rem] shadow-2xl max-w-md w-full p-10 border border-white">
                        <h3 className="text-2xl font-black text-gray-900 mb-2">Demander une visite</h3>
                        <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-8">
                            {property.titre}
                        </p>

                        <div className="space-y-6">
                            <div>
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">
                                    Date et heure souhaitée
                                </label>
                                <input
                                    type="datetime-local"
                                    value={requestedDate}
                                    onChange={(e) => setRequestedDate(e.target.value)}
                                    className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-indigo-600/10 focus:border-indigo-600 outline-none transition-all font-bold text-gray-900"
                                    min={new Date(Date.now() + 3600000).toISOString().slice(0, 16)}
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">
                                    Message au propriétaire (optionnel)
                                </label>
                                <textarea
                                    value={studentMessage}
                                    onChange={(e) => setStudentMessage(e.target.value)}
                                    rows={4}
                                    placeholder="Ex: Je suis disponible en semaine après 16h..."
                                    className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-indigo-600/10 focus:border-indigo-600 outline-none transition-all resize-none font-medium text-gray-900"
                                />
                            </div>
                        </div>

                        <div className="flex gap-4 mt-8">
                            <button
                                onClick={() => {
                                    setShowVisitForm(false);
                                    setRequestedDate('');
                                    setStudentMessage('');
                                }}
                                className="flex-1 py-4 text-gray-400 font-black text-xs uppercase tracking-widest hover:text-gray-600 transition-colors"
                                disabled={submitting}
                            >
                                Annuler
                            </button>
                            <button
                                onClick={handleRequestVisit}
                                disabled={submitting}
                                className="flex-[2] py-4 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 transition-all font-black shadow-lg shadow-indigo-600/20 disabled:opacity-70 flex items-center justify-center gap-2 uppercase tracking-widest text-xs"
                            >
                                {submitting ? 'Envoi...' : 'Confirmer'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

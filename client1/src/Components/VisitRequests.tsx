import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, MapPin, Clock, CheckCircle, XCircle, AlertCircle, Trash2, ArrowLeft } from 'lucide-react';
import axios from 'axios';
import Swal from 'sweetalert2';

interface Visit {
    _id: string;
    homeId: {
        _id: string;
        titre: string;
        adresse: {
            ville: string;
        };
        images: string[];
        prix: number;
    };
    requestedDate: string;
    status: 'pending' | 'accepted' | 'refused' | 'cancelled';
    studentMessage: string;
    ownerResponse: string;
    createdAt: string;
}

export default function VisitRequests() {
    const navigate = useNavigate();
    const [visits, setVisits] = useState<Visit[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchVisits();
    }, []);

    const fetchVisits = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('http://localhost:3500/api/visits/student', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setVisits(response.data.data || []);
        } catch (error) {
            console.error('Erreur chargement visites:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCancelVisit = async (visitId: string, homeTitle: string) => {
        const result = await Swal.fire({
            title: 'Annuler ?',
            text: `"${homeTitle}" ?`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#2563EB',
            cancelButtonColor: '#94A3B8',
            confirmButtonText: 'Oui',
            cancelButtonText: 'Non'
        });

        if (!result.isConfirmed) return;

        try {
            const token = localStorage.getItem('token');
            await axios.delete(`http://localhost:3500/api/visits/cancel/${visitId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            Swal.fire({ icon: 'success', title: 'Annulée', timer: 1500, showConfirmButton: false });
            fetchVisits();
        } catch (error) {
            Swal.fire('Erreur', 'Impossible d\'annuler', 'error');
        }
    };

    const getStatusConfig = (status: string) => {
        switch (status) {
            case 'pending':
                return { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', icon: AlertCircle, label: 'En attente' };
            case 'accepted':
                return { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200', icon: CheckCircle, label: 'Acceptée' };
            case 'refused':
                return { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200', icon: XCircle, label: 'Refusée' };
            case 'cancelled':
                return { bg: 'bg-gray-50', text: 'text-gray-600', border: 'border-gray-200', icon: XCircle, label: 'Annulée' };
            default:
                return { bg: 'bg-gray-50', text: 'text-gray-600', border: 'border-gray-200', icon: AlertCircle, label: status };
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-4xl mx-auto px-4 py-8">

                {/* Header compact */}
                <div className="mb-8 flex items-center justify-between">
                    <button
                        onClick={() => navigate('/student/dashboard')}
                        className="flex items-center gap-1 text-gray-600 hover:text-gray-900 text-sm"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Retour
                    </button>

                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-gray-200 rounded-lg">
                            <Calendar className="w-5 h-5 text-gray-700" />
                        </div>
                        <div>
                            <h1 className="text-xl font-semibold text-gray-900">Mes demandes de visite</h1>
                            <p className="text-sm text-gray-500">{visits.length} demande{visits.length > 1 ? 's' : ''}</p>
                        </div>
                    </div>
                </div>

                {/* Loading */}
                {loading && (
                    <div className="flex justify-center py-16">
                        <div className="w-8 h-8 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin"></div>
                    </div>
                )}

                {/* Empty State compact */}
                {!loading && visits.length === 0 && (
                    <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
                        <div className="w-16 h-16 bg-gray-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                            <Calendar className="w-8 h-8 text-gray-400" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-1">Aucune demande</h3>
                        <p className="text-sm text-gray-500 mb-4">Parcourez et demandez une visite</p>
                        <button
                            onClick={() => navigate('/student/dashboard')}
                            className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700"
                        >
                            Voir les logements
                        </button>
                    </div>
                )}

                {/* Liste ultra-compacte */}
                {!loading && visits.length > 0 && (
                    <div className="space-y-4">
                        {visits.map((visit) => {
                            const status = getStatusConfig(visit.status);
                            const StatusIcon = status.icon;

                            return (
                                <div
                                    key={visit._id}
                                    className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-sm transition-shadow flex"
                                >
                                    {/* Thumbnail petite */}
                                    <div
                                        className="w-24 h-24 flex-shrink-0 cursor-pointer overflow-hidden"
                                        onClick={() => navigate(`/property/${visit.homeId._id}`)}
                                    >
                                        <img
                                            src={visit.homeId.images?.[0] || "https://via.placeholder.com/150"}
                                            alt={visit.homeId.titre}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>

                                    {/* Contenu dense */}
                                    <div className="flex-1 p-4 flex justify-between items-center">
                                        <div className="flex-1">
                                            <h3
                                                onClick={() => navigate(`/property/${visit.homeId._id}`)}
                                                className="font-medium text-gray-900 hover:text-blue-600 cursor-pointer text-base"
                                            >
                                                {visit.homeId.titre}
                                            </h3>
                                            <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                                                <div className="flex items-center gap-1">
                                                    <MapPin className="w-3.5 h-3.5" />
                                                    {visit.homeId.adresse.ville}
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <Clock className="w-3.5 h-3.5" />
                                                    {new Date(visit.requestedDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                                                </div>
                                            </div>

                                            {(visit.studentMessage || visit.ownerResponse) && (
                                                <div className="text-xs text-gray-500 mt-2 line-clamp-1">
                                                    {visit.ownerResponse ? `Réponse: ${visit.ownerResponse}` : `Message: ${visit.studentMessage}`}
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <div className={`px-2.5 py-1 rounded-full text-xs font-medium border ${status.bg} ${status.text} ${status.border} flex items-center gap-1`}>
                                                <StatusIcon className="w-3.5 h-3.5" />
                                                {status.label}
                                            </div>

                                            {visit.status === 'pending' && (
                                                <button
                                                    onClick={() => handleCancelVisit(visit._id, visit.homeId.titre)}
                                                    className="text-red-600 hover:text-red-700"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, Clock, CheckCircle, XCircle, AlertCircle, User, Mail, Filter, ChevronRight, MessageSquare, Home, MoreVertical } from 'lucide-react';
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
    };
    studentId: {
        nom: string;
        prenom: string;
        email: string;
    };
    requestedDate: string;
    status: 'pending' | 'accepted' | 'refused' | 'cancelled';
    studentMessage: string;
    ownerResponse: string;
    createdAt: string;
}

export default function OwnerVisits() {
    const [visits, setVisits] = useState<Visit[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | 'pending' | 'accepted' | 'refused'>('all');

    useEffect(() => {
        fetchVisits();
    }, []);

    const fetchVisits = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('http://localhost:3500/api/visits/owner', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setVisits(response.data.data || []);
        } catch (error) {
            console.error('Erreur chargement visites:', error);
            Swal.fire('Erreur', 'Impossible de charger les demandes de visite', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleAccept = async (visitId: string, homeTitle: string) => {
        const { value: response } = await Swal.fire({
            title: 'Accepter la visite',
            text: `Accepter la demande pour "${homeTitle}"`,
            input: 'textarea',
            inputLabel: 'Message pour l\'étudiant (optionnel)',
            inputPlaceholder: 'Ex: Rendez-vous confirmé, à bientôt !',
            inputAttributes: {
                'aria-label': 'Message optionnel'
            },
            showCancelButton: true,
            confirmButtonColor: '#10B981',
            cancelButtonColor: '#6B7280',
            confirmButtonText: 'Confirmer l\'acceptation',
            cancelButtonText: 'Annuler'
        });

        if (response !== undefined) {
            try {
                const token = localStorage.getItem('token');
                await axios.put(`http://localhost:3500/api/visits/accept/${visitId}`, {
                    ownerResponse: response || ''
                }, {
                    headers: { Authorization: `Bearer ${token}` }
                });

                Swal.fire({
                    icon: 'success',
                    title: 'Demande acceptée',
                    text: 'La visite a été confirmée avec succès',
                    timer: 2000,
                    showConfirmButton: false,
                    background: '#F9FAFB',
                    color: '#111827'
                });

                fetchVisits();
            } catch (error) {
                Swal.fire('Erreur', 'Impossible d\'accepter la demande', 'error');
            }
        }
    };

    const handleRefuse = async (visitId: string, homeTitle: string) => {
        const { value: response } = await Swal.fire({
            title: 'Refuser la visite',
            text: `Refuser la demande pour "${homeTitle}"`,
            input: 'textarea',
            inputLabel: 'Raison du refus (optionnel)',
            inputPlaceholder: 'Ex: Logement déjà loué, date non disponible...',
            inputAttributes: {
                'aria-label': 'Raison du refus'
            },
            showCancelButton: true,
            confirmButtonColor: '#EF4444',
            cancelButtonColor: '#6B7280',
            confirmButtonText: 'Confirmer le refus',
            cancelButtonText: 'Annuler'
        });

        if (response !== undefined) {
            try {
                const token = localStorage.getItem('token');
                await axios.put(`http://localhost:3500/api/visits/refuse/${visitId}`, {
                    ownerResponse: response || ''
                }, {
                    headers: { Authorization: `Bearer ${token}` }
                });

                Swal.fire({
                    icon: 'success',
                    title: 'Demande refusée',
                    text: 'La demande a été refusée',
                    timer: 2000,
                    showConfirmButton: false,
                    background: '#F9FAFB',
                    color: '#111827'
                });

                fetchVisits();
            } catch (error) {
                Swal.fire('Erreur', 'Impossible de refuser la demande', 'error');
            }
        }
    };

    const getStatusConfig = (status: string) => {
        switch (status) {
            case 'pending':
                return {
                    color: 'bg-amber-50 text-amber-700 border-amber-200',
                    icon: AlertCircle,
                    label: 'En attente',
                    dotColor: 'bg-amber-500'
                };
            case 'accepted':
                return {
                    color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                    icon: CheckCircle,
                    label: 'Acceptée',
                    dotColor: 'bg-emerald-500'
                };
            case 'refused':
                return {
                    color: 'bg-rose-50 text-rose-700 border-rose-200',
                    icon: XCircle,
                    label: 'Refusée',
                    dotColor: 'bg-rose-500'
                };
            case 'cancelled':
                return {
                    color: 'bg-gray-100 text-gray-700 border-gray-200',
                    icon: XCircle,
                    label: 'Annulée',
                    dotColor: 'bg-gray-500'
                };
            default:
                return {
                    color: 'bg-gray-100 text-gray-700 border-gray-200',
                    icon: AlertCircle,
                    label: status,
                    dotColor: 'bg-gray-500'
                };
        }
    };

    const filteredVisits = filter === 'all'
        ? visits
        : visits.filter(v => v.status === filter);

    const pendingCount = visits.filter(v => v.status === 'pending').length;

    const formatDate = (dateString: string) => {
        if (!dateString) return 'Date non disponible';
        
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return 'Date invalide';
        
        const now = new Date();
        const diffTime = Math.abs(now.getTime() - date.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
            return 'Hier';
        } else if (diffDays < 7) {
            return `Il y a ${diffDays} jours`;
        }
        
        return date.toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    const getStudentInitials = (student: { prenom?: string; nom?: string }) => {
        if (!student || !student.prenom || !student.nom) return '??';
        return `${student.prenom.charAt(0)}${student.nom.charAt(0)}`.toUpperCase();
    };

    const getSafeImageUrl = (images?: string[]) => {
        if (!images || images.length === 0) {
            return 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80';
        }
        return images[0];
    };

    const getSafeHomeInfo = (homeId?: any) => {
        if (!homeId) {
            return {
                titre: 'Propriété non disponible',
                ville: 'Ville inconnue',
                images: []
            };
        }
        return {
            titre: homeId.titre || 'Propriété sans titre',
            ville: homeId.adresse?.ville || 'Ville non spécifiée',
            images: homeId.images || []
        };
    };

    const getSafeStudentInfo = (studentId?: any) => {
        if (!studentId) {
            return {
                nom: 'Non',
                prenom: 'Disponible',
                email: 'email@non-disponible.com'
            };
        }
        return {
            nom: studentId.nom || 'Nom inconnu',
            prenom: studentId.prenom || 'Prénom inconnu',
            email: studentId.email || 'email@inconnu.com'
        };
    };

    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-10">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 bg-gradient-to-br from-gray-900 to-gray-700 rounded-2xl flex items-center justify-center shadow-lg">
                                <Calendar className="w-7 h-7 text-white" />
                            </div>
                            <div>
                                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-1">
                                    Demandes de visite
                                </h1>
                                <p className="text-gray-600">
                                    Gérez les demandes de visite pour vos propriétés
                                </p>
                            </div>
                        </div>
                        
                        <div className="flex items-center gap-3">
                            <div className="px-4 py-2 bg-white rounded-xl border border-gray-200 shadow-sm">
                                <span className="text-sm text-gray-600">Total: </span>
                                <span className="font-semibold text-gray-900">{visits.length}</span>
                            </div>
                            {pendingCount > 0 && (
                                <div className="px-4 py-2 bg-amber-50 rounded-xl border border-amber-200">
                                    <span className="text-sm text-amber-700">En attente: </span>
                                    <span className="font-semibold text-amber-700">{pendingCount}</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                    {/* Sidebar Filters */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm sticky top-8">
                            <div className="flex items-center gap-2 mb-6">
                                <Filter className="w-5 h-5 text-gray-600" />
                                <h2 className="text-lg font-semibold text-gray-900">Filtres</h2>
                            </div>
                            
                            <div className="space-y-2">
                                <button
                                    onClick={() => setFilter('all')}
                                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-left transition-all ${filter === 'all'
                                        ? 'bg-gray-900 text-white'
                                        : 'text-gray-700 hover:bg-gray-50'
                                    }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-2 h-2 rounded-full bg-gray-400"></div>
                                        <span className="font-medium">Toutes les demandes</span>
                                    </div>
                                    <span className="text-sm opacity-80">{visits.length}</span>
                                </button>
                                
                                <button
                                    onClick={() => setFilter('pending')}
                                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-left transition-all ${filter === 'pending'
                                        ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                        : 'text-gray-700 hover:bg-gray-50'
                                    }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-2 h-2 rounded-full bg-amber-500"></div>
                                        <span className="font-medium">En attente</span>
                                    </div>
                                    <span className="text-sm opacity-80">{pendingCount}</span>
                                </button>
                                
                                <button
                                    onClick={() => setFilter('accepted')}
                                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-left transition-all ${filter === 'accepted'
                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                        : 'text-gray-700 hover:bg-gray-50'
                                    }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                                        <span className="font-medium">Acceptées</span>
                                    </div>
                                    <span className="text-sm opacity-80">{visits.filter(v => v.status === 'accepted').length}</span>
                                </button>
                                
                                <button
                                    onClick={() => setFilter('refused')}
                                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-left transition-all ${filter === 'refused'
                                        ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                        : 'text-gray-700 hover:bg-gray-50'
                                    }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-2 h-2 rounded-full bg-rose-500"></div>
                                        <span className="font-medium">Refusées</span>
                                    </div>
                                    <span className="text-sm opacity-80">{visits.filter(v => v.status === 'refused').length}</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Visits List */}
                    <div className="lg:col-span-3">
                        {loading ? (
                            <div className="space-y-4">
                                {[1, 2, 3].map((i) => (
                                    <div key={i} className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm animate-pulse">
                                        <div className="flex gap-4">
                                            <div className="w-24 h-24 bg-gray-200 rounded-xl"></div>
                                            <div className="flex-1 space-y-3">
                                                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                                                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                                                <div className="h-8 bg-gray-200 rounded w-1/4"></div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : filteredVisits.length === 0 ? (
                            <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center shadow-sm">
                                <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gray-50 flex items-center justify-center">
                                    <Calendar className="w-10 h-10 text-gray-400" />
                                </div>
                                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                                    Aucune demande {filter !== 'all' ? 'dans cette catégorie' : 'pour le moment'}
                                </h3>
                                <p className="text-gray-500 max-w-md mx-auto">
                                    {filter === 'all' 
                                        ? 'Vous n\'avez pas encore reçu de demandes de visite pour vos propriétés.'
                                        : 'Toutes les demandes dans cette catégorie ont été traitées.'}
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                {filteredVisits.map((visit) => {
                                    const statusConfig = getStatusConfig(visit.status);
                                    const StatusIcon = statusConfig.icon;
                                    const homeInfo = getSafeHomeInfo(visit.homeId);
                                    const studentInfo = getSafeStudentInfo(visit.studentId);

                                    return (
                                        <div
                                            key={visit._id}
                                            className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-all duration-300"
                                        >
                                            <div className="p-6">
                                                <div className="flex flex-col md:flex-row gap-6">
                                                    {/* Property Image */}
                                                    <div className="md:w-40 md:h-40 w-full h-48 rounded-xl overflow-hidden flex-shrink-0">
                                                        <img
                                                            src={getSafeImageUrl(homeInfo.images)}
                                                            alt={homeInfo.titre}
                                                            className="w-full h-full object-cover transition-transform hover:scale-105 duration-500"
                                                            onError={(e) => {
                                                                e.currentTarget.src = 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80';
                                                            }}
                                                        />
                                                    </div>

                                                    {/* Visit Details */}
                                                    <div className="flex-1">
                                                        {/* Header with status */}
                                                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-4">
                                                            <div>
                                                                <div className="flex items-center gap-2 mb-2">
                                                                    <Home className="w-4 h-4 text-gray-400" />
                                                                    <span className="text-sm text-gray-500">Propriété</span>
                                                                </div>
                                                                <h3 className="text-xl font-bold text-gray-900 mb-1">
                                                                    {homeInfo.titre}
                                                                </h3>
                                                                <div className="flex items-center text-gray-600 text-sm">
                                                                    <MapPin className="w-4 h-4 mr-1.5" />
                                                                    {homeInfo.ville}
                                                                </div>
                                                            </div>
                                                            
                                                            <div className="flex items-start gap-3">
                                                                <div className="text-right">
                                                                    <div className="text-sm text-gray-500 mb-1">Demandée le</div>
                                                                    <div className="text-sm font-medium text-gray-900">
                                                                        {formatDate(visit.createdAt)}
                                                                    </div>
                                                                </div>
                                                                <div className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${statusConfig.color} flex items-center gap-1.5`}>
                                                                    <div className={`w-2 h-2 rounded-full ${statusConfig.dotColor}`}></div>
                                                                    {statusConfig.label}
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {/* Student Info */}
                                                        <div className="mb-6">
                                                            <div className="flex items-center gap-2 mb-3">
                                                                <User className="w-4 h-4 text-gray-400" />
                                                                <span className="text-sm font-medium text-gray-700">Étudiant</span>
                                                            </div>
                                                            <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                                                                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                                                                    <div className="flex items-center gap-3">
                                                                        <div className="w-10 h-10 bg-gradient-to-br from-gray-900 to-gray-700 rounded-full flex items-center justify-center text-white font-semibold">
                                                                            {getStudentInitials(studentInfo)}
                                                                        </div>
                                                                        <div>
                                                                            <div className="font-semibold text-gray-900">
                                                                                {studentInfo.prenom} {studentInfo.nom}
                                                                            </div>
                                                                            <div className="text-sm text-gray-600 flex items-center gap-1.5">
                                                                                <Mail className="w-3.5 h-3.5" />
                                                                                {studentInfo.email}
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                    <div className="sm:ml-auto">
                                                                        <div className="flex items-center text-gray-600 text-sm">
                                                                            <Clock className="w-4 h-4 mr-1.5 text-gray-400" />
                                                                            <span className="font-medium">
                                                                                {visit.requestedDate ? new Date(visit.requestedDate).toLocaleDateString('fr-FR', {
                                                                                    weekday: 'long',
                                                                                    day: 'numeric',
                                                                                    month: 'long',
                                                                                    hour: '2-digit',
                                                                                    minute: '2-digit'
                                                                                }) : 'Date non spécifiée'}
                                                                            </span>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {/* Messages */}
                                                        <div className="space-y-3 mb-6">
                                                            {visit.studentMessage && (
                                                                <div className="bg-blue-50/50 rounded-xl p-4 border border-blue-100">
                                                                    <div className="flex items-center gap-2 mb-2">
                                                                        <MessageSquare className="w-4 h-4 text-blue-500" />
                                                                        <span className="text-sm font-medium text-blue-700">Message de l'étudiant</span>
                                                                    </div>
                                                                    <p className="text-gray-700 text-sm leading-relaxed">
                                                                        {visit.studentMessage}
                                                                    </p>
                                                                </div>
                                                            )}

                                                            {visit.ownerResponse && (
                                                                <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                                                                    <div className="flex items-center gap-2 mb-2">
                                                                        <MessageSquare className="w-4 h-4 text-gray-500" />
                                                                        <span className="text-sm font-medium text-gray-700">Votre réponse</span>
                                                                    </div>
                                                                    <p className="text-gray-700 text-sm leading-relaxed">
                                                                        {visit.ownerResponse}
                                                                    </p>
                                                                </div>
                                                            )}
                                                        </div>

                                                        {/* Actions */}
                                                        {visit.status === 'pending' && (
                                                            <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-100">
                                                                <button
                                                                    onClick={() => handleAccept(visit._id, homeInfo.titre)}
                                                                    className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors font-medium shadow-sm"
                                                                >
                                                                    <CheckCircle className="w-5 h-5" />
                                                                    Accepter la visite
                                                                </button>
                                                                <button
                                                                    onClick={() => handleRefuse(visit._id, homeInfo.titre)}
                                                                    className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-rose-600 text-white rounded-xl hover:bg-rose-700 transition-colors font-medium shadow-sm"
                                                                >
                                                                    <XCircle className="w-5 h-5" />
                                                                    Refuser la demande
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
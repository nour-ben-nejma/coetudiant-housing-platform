import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, Clock, CheckCircle, XCircle, AlertCircle, User, Mail, Filter, ChevronRight, MessageSquare, Home, MoreVertical } from 'lucide-react';
import axios from 'axios';
import { useTheme } from '../../Contexts/ThemeContext.tsx';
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
    const { t } = useTheme();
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

    const getStudentInitials = (student: { prenom?: string; nom?: string; firstName?: string; lastName?: string }) => {
        const first = student?.prenom || student?.firstName;
        const last = student?.nom || student?.lastName;
        if (!first || !last) return '??';
        return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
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
            nom: studentId.lastName || studentId.nom || 'Nom inconnu',
            prenom: studentId.firstName || studentId.prenom || 'Prénom inconnu',
            email: studentId.email || 'email@inconnu.com'
        };
    };

    return (
        <div className="min-h-screen bg-[#F7F7F7] py-8 px-4 sm:px-6 lg:px-8 font-sans">
            <div className="max-w-6xl mx-auto">
                {/* Header - Clean Elegance */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
                    <div>
                        <div className="w-12 h-12 bg-white rounded-xl shadow-sm border border-gray-100 flex items-center justify-center mb-6">
                            <Calendar className="w-6 h-6 text-airbnb-green" strokeWidth={1.5} />
                        </div>
                        <h1 className="text-3xl md:text-4xl font-semibold text-gray-900 tracking-tight mb-2">
                            {t.visitRequestsTitle}
                        </h1>
                        <p className="text-gray-500 text-base">
                            Consultez et gérez les demandes de visite pour vos biens.
                        </p>
                    </div>

                    <div className="flex gap-4">
                        <div className="flex flex-col">
                            <span className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Total</span>
                            <span className="text-2xl font-semibold text-gray-900">{visits.length}</span>
                        </div>
                        {pendingCount > 0 && (
                            <>
                                <div className="w-px h-10 bg-gray-200 self-center hidden sm:block"></div>
                                <div className="flex flex-col">
                                    <span className="text-xs font-medium text-amber-600 uppercase tracking-wider mb-1">En attente</span>
                                    <span className="text-2xl font-semibold text-amber-600">{pendingCount}</span>
                                </div>
                            </>
                        )}
                    </div>
                </div>

                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Filters Sidebar */}
                    <div className="w-full lg:w-72 flex-shrink-0">
                        <div className="bg-white rounded-2xl border border-gray-200/60 p-5 shadow-sm lg:sticky lg:top-8">
                            <h2 className="text-sm font-semibold text-gray-900 mb-4 px-2">Filtres de statut</h2>
                            <div className="space-y-1">
                                {[
                                    { id: 'all', label: 'Toutes les demandes', count: visits.length, dot: 'bg-gray-800' },
                                    { id: 'pending', label: 'En attente', count: pendingCount, dot: 'bg-amber-500' },
                                    { id: 'accepted', label: 'Acceptées', count: visits.filter(v => v.status === 'accepted').length, dot: 'bg-emerald-500' },
                                    { id: 'refused', label: 'Refusées', count: visits.filter(v => v.status === 'refused').length, dot: 'bg-rose-500' }
                                ].map((f) => (
                                    <button
                                        key={f.id}
                                        onClick={() => setFilter(f.id as any)}
                                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm transition-colors ${
                                            filter === f.id
                                                ? 'bg-gray-100 text-gray-900 font-medium'
                                                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                        }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className={`w-2 h-2 rounded-full ${f.dot}`}></div>
                                            {f.label}
                                        </div>
                                        <span className={`text-xs ${filter === f.id ? 'font-semibold' : 'text-gray-400'}`}>
                                            {f.count}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Visits List */}
                    <div className="flex-1 min-w-0">
                        {loading ? (
                            <div className="space-y-4">
                                {[1, 2, 3].map((i) => (
                                    <div key={i} className="bg-white rounded-2xl border border-gray-200/60 p-4 md:p-6 shadow-sm animate-pulse flex flex-col sm:flex-row gap-6">
                                        <div className="w-full sm:w-48 h-48 bg-gray-100 rounded-xl"></div>
                                        <div className="flex-1 space-y-4 py-2">
                                            <div className="h-4 bg-gray-100 rounded-md w-1/4"></div>
                                            <div className="h-6 bg-gray-100 rounded-md w-3/4"></div>
                                            <div className="h-20 bg-gray-50 rounded-xl w-full mt-4"></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : filteredVisits.length === 0 ? (
                            <div className="bg-white rounded-2xl border border-gray-200/60 p-12 text-center shadow-sm">
                                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-50 flex items-center justify-center border border-gray-100">
                                    <CheckCircle className="w-6 h-6 text-gray-300" />
                                </div>
                                <h3 className="text-lg font-medium text-gray-900 mb-1">
                                    {filter !== 'all' ? 'Aucune demande correspondante' : 'Vous êtes à jour'}
                                </h3>
                                <p className="text-gray-500 text-sm">
                                    {filter === 'all'
                                        ? 'Vous n\'avez pas de nouvelles demandes de visite pour le moment.'
                                        : 'Aucune de vos demandes ne correspond à ce filtre.'}
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                {filteredVisits.map((visit) => {
                                    const statusConfig = getStatusConfig(visit.status);
                                    const homeInfo = getSafeHomeInfo(visit.homeId);
                                    const studentInfo = getSafeStudentInfo(visit.studentId);

                                    return (
                                        <div
                                            key={visit._id}
                                            className="bg-white rounded-2xl border border-gray-200/60 overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300"
                                        >
                                            <div className="flex flex-col sm:flex-row">
                                                {/* Image Block */}
                                                <div className="w-full sm:w-64 h-56 sm:h-auto relative flex-shrink-0">
                                                    <img
                                                        src={getSafeImageUrl(homeInfo.images)}
                                                        alt={homeInfo.titre}
                                                        className="absolute inset-0 w-full h-full object-cover"
                                                        onError={(e) => {
                                                            e.currentTarget.src = 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80';
                                                        }}
                                                    />
                                                    <div className="absolute top-4 left-4">
                                                        <div className={`px-3 py-1.5 rounded-lg text-xs font-medium bg-white/95 backdrop-blur shadow-sm border flex items-center gap-1.5 ${visit.status === 'pending' ? 'text-amber-700 border-amber-200' : visit.status==='accepted' ? 'text-emerald-700 border-emerald-200' : 'text-rose-700 border-rose-200'}`}>
                                                            <div className={`w-1.5 h-1.5 rounded-full ${statusConfig.dotColor}`}></div>
                                                            {statusConfig.label}
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Content Block */}
                                                <div className="flex-1 p-5 md:p-6 flex flex-col min-w-0">
                                                    <div className="flex flex-col items-start gap-1 mb-4">
                                                        <div className="flex items-center text-xs text-gray-500 font-medium tracking-wide">
                                                            <MapPin className="w-3.5 h-3.5 mr-1" />
                                                            <span className="uppercase">{homeInfo.ville}</span>
                                                            <span className="mx-2">•</span>
                                                            <span className="text-gray-400">Demandée le {formatDate(visit.createdAt)}</span>
                                                        </div>
                                                        <h3 className="text-xl font-semibold text-gray-900 tracking-tight leading-tight line-clamp-2">
                                                            {homeInfo.titre}
                                                        </h3>
                                                    </div>

                                                    {/* Profile & Date Card */}
                                                    <div className="bg-[#F9FAFB] rounded-xl p-4 border border-gray-100 flex flex-col md:flex-row gap-4 md:gap-6 mb-5">
                                                        <div className="flex items-center gap-3 md:flex-1">
                                                            <div className="w-10 h-10 bg-gray-900 rounded-full flex items-center justify-center text-white font-medium text-sm flex-shrink-0">
                                                                {getStudentInitials(studentInfo)}
                                                            </div>
                                                            <div className="min-w-0">
                                                                <div className="font-semibold text-gray-900 text-sm truncate">
                                                                    {studentInfo.prenom} {studentInfo.nom}
                                                                </div>
                                                                <div className="text-xs text-gray-500 truncate flex items-center gap-1 mt-0.5">
                                                                    <Mail className="w-3.5 h-3.5" /> {studentInfo.email}
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="hidden md:block w-px h-8 bg-gray-200 my-auto"></div>
                                                        <div className="flex items-start gap-2 md:flex-1 md:my-auto">
                                                            <Clock className="w-4 h-4 text-airbnb-green mt-0.5 flex-shrink-0" />
                                                            <div>
                                                                <p className="text-xs font-medium text-gray-500 mb-0.5">Date souhaitée</p>
                                                                <p className="font-medium text-sm text-gray-900">
                                                                    {visit.requestedDate ? new Date(visit.requestedDate).toLocaleDateString('fr-FR', {
                                                                        weekday: 'long',
                                                                        day: 'numeric',
                                                                        month: 'long',
                                                                        hour: '2-digit',
                                                                        minute: '2-digit'
                                                                    }) : 'Non spécifiée'}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="space-y-4 mb-5">
                                                        {visit.studentMessage && (
                                                            <div>
                                                                <p className="text-xs font-medium text-gray-500 mb-1.5 flex items-center gap-1.5">
                                                                    <MessageSquare className="w-3.5 h-3.5" /> Message de l'étudiant
                                                                </p>
                                                                <p className="text-gray-700 text-sm leading-relaxed pl-5 border-l-2 border-gray-200">
                                                                    "{visit.studentMessage}"
                                                                </p>
                                                            </div>
                                                        )}
                                                        {visit.ownerResponse && (
                                                            <div>
                                                                <p className="text-xs font-medium text-gray-500 mb-1.5 flex items-center gap-1.5">
                                                                    <CheckCircle className="w-3.5 h-3.5" /> Votre réponse
                                                                </p>
                                                                <p className="text-gray-700 text-sm leading-relaxed pl-5 border-l-2 border-gray-200">
                                                                    {visit.ownerResponse}
                                                                </p>
                                                            </div>
                                                        )}
                                                    </div>

                                                    {visit.status === 'pending' && (
                                                        <div className="flex flex-col sm:flex-row gap-3 mt-auto pt-4 border-t border-gray-100">
                                                            <button
                                                                onClick={() => handleAccept(visit._id, homeInfo.titre)}
                                                                className="flex items-center justify-center gap-2 px-5 py-2.5 bg-gray-900 text-white rounded-lg hover:bg-black transition-colors text-sm font-medium w-full sm:w-auto"
                                                            >
                                                                Confirmer la visite
                                                            </button>
                                                            <button
                                                                onClick={() => handleRefuse(visit._id, homeInfo.titre)}
                                                                className="flex items-center justify-center gap-2 px-5 py-2.5 bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium w-full sm:w-auto"
                                                            >
                                                                Refuser
                                                            </button>
                                                        </div>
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
            </div>
        </div>
    );
}
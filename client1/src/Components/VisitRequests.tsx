import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, Trash2, ArrowLeft, ChevronRight, AlertCircle, CheckCircle2, XCircle } from 'lucide-react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { useTheme } from '../Contexts/ThemeContext.tsx';

interface Visit {
    _id: string;
    homeId: {
        _id: string;
        titre: string;
        adresse: { ville: string };
        images: string[];
    };
    requestedDate: string;
    status: 'pending' | 'accepted' | 'refused' | 'cancelled';
    studentMessage: string;
    ownerResponse: string;
}

export default function VisitRequests() {
    const navigate = useNavigate();
    const { t } = useTheme();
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
        } finally {
            setLoading(false);
        }
    };

    const handleCancelVisit = async (visitId: string, homeTitle: string) => {
        const result = await Swal.fire({
            title: 'Annuler ?',
            text: `Voulez-vous annuler pour "${homeTitle}" ?`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#3A5A40',
            confirmButtonText: 'Confirmer'
        });

        if (!result.isConfirmed) return;

        try {
            const token = localStorage.getItem('token');
            await axios.delete(`http://localhost:3500/api/visits/cancel/${visitId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchVisits();
        } catch (error) {
            Swal.fire('Erreur', 'Impossible d\'annuler', 'error');
        }
    };

    const getStatusConfig = (status: string) => {
        switch (status) {
            case 'pending': return { label: 'En attente', color: 'text-amber-500', bg: 'bg-amber-50', icon: AlertCircle };
            case 'accepted': return { label: 'Acceptée', color: 'text-airbnb-green', bg: 'bg-airbnb-green/5', icon: CheckCircle2 };
            case 'refused': return { label: 'Refusée', color: 'text-rose-500', bg: 'bg-rose-50', icon: XCircle };
            default: return { label: status, color: 'text-slate-300', bg: 'bg-slate-50', icon: AlertCircle };
        }
    }

    return (
        <div className="min-h-screen bg-[#FDFDFD] text-slate-900 font-sans selection:bg-airbnb-green/10">
            <div className="max-w-5xl mx-auto px-6 pt-10 pb-6 border-b border-slate-100 bg-white">
                <button
                    onClick={() => navigate('/')}
                    className="flex items-center gap-1 text-[10px] font-black text-airbnb-green hover:text-airbnb-dark mb-4 transition-all uppercase tracking-[0.2em]"
                >
                    <ArrowLeft className="w-3 h-3" /> {t.back}
                </button>
                <h1 className="text-4xl font-black tracking-tight">Mes <span className="text-airbnb-green">visites</span>.</h1>
            </div>

            <div className="max-w-5xl mx-auto px-6 pt-10 pb-24">
                {loading ? (
                    <div className="space-y-4">
                        {[...Array(2)].map((_, i) => (
                            <div key={i} className="h-32 bg-slate-50 rounded-2xl animate-pulse" />
                        ))}
                    </div>
                ) : visits.length === 0 ? (
                    <div className="py-20 text-center">
                        <Calendar className="w-12 h-12 text-slate-100 mx-auto mb-4" />
                        <h3 className="text-xl font-bold">Aucune visite.</h3>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {visits.map((visit) => {
                            const status = getStatusConfig(visit.status);
                            const Icon = status.icon;

                            return (
                                <div key={visit._id} className="group bg-white rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-airbnb-green/5 transition-all flex flex-col sm:flex-row overflow-hidden">
                                    <div className="w-full sm:w-48 aspect-video sm:aspect-square bg-slate-50 overflow-hidden">
                                        <img src={visit.homeId.images?.[0] || '/placeholder.jpg'} className="w-full h-full object-cover group-hover:scale-105 transition-all duration-700" alt="" />
                                    </div>
                                    <div className="flex-1 p-6 flex flex-col justify-between">
                                        <div>
                                            <div className="flex justify-between items-start mb-2">
                                                <div className={`px-2 py-0.5 rounded-lg ${status.bg} ${status.color} text-[9px] font-black uppercase tracking-wider flex items-center gap-1.5`}>
                                                    <Icon className="w-3 h-3" /> {status.label}
                                                </div>
                                                {visit.status === 'pending' && (
                                                    <button onClick={() => handleCancelVisit(visit._id, visit.homeId.titre)} className="text-slate-300 hover:text-rose-500 transition-colors">
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                )}
                                            </div>
                                            <h3 className="text-xl font-bold text-slate-900 mb-4">{visit.homeId.titre}</h3>
                                            <div className="flex gap-6">
                                                <div className="flex items-center gap-2 text-[11px] font-bold text-slate-500">
                                                    <Calendar className="w-4 h-4 text-airbnb-green" /> {new Date(visit.requestedDate).toLocaleDateString()}
                                                </div>
                                                <div className="flex items-center gap-2 text-[11px] font-bold text-slate-500 border-l border-slate-100 pl-6">
                                                    <Clock className="w-4 h-4 text-airbnb-green" /> {new Date(visit.requestedDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="mt-4 pt-4 border-t border-slate-50 flex items-center justify-between">
                                            <p className="text-xs text-slate-400 italic max-w-[80%] truncate">"{visit.studentMessage || "Pas de message"}"</p>
                                            <button onClick={() => navigate(`/property/${visit.homeId._id}`)} className="text-airbnb-green font-black text-[10px] uppercase tracking-widest flex items-center gap-1">Details <ChevronRight className="w-3.5 h-3.5" /></button>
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
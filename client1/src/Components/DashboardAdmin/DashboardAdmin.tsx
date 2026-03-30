import React, { useEffect, useState } from 'react';
import { Users, UserCheck, UserX, Activity } from 'lucide-react';
import axios from 'axios';

const DashboardAdmin = () => {
    const [stats, setStats] = useState({
        pending: 0,
        approved: 0, // Placeholder
        total: 0     // Placeholder
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Pour l'instant, on fetch juste les pending count via la liste
        // Idéalement on aurait un endpoint /admin/stats
        const fetchStats = async () => {
            try {
                const token = localStorage.getItem('token');
                const response = await axios.get('http://localhost:3500/api/admin/pending-users', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setStats(prev => ({ ...prev, pending: response.data.count }));
            } catch (error) {
                console.error("Erreur stats:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    const StatCard = ({ title, value, icon: Icon, color }: any) => (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
            <div>
                <p className="text-gray-500 text-sm font-medium mb-1">{title}</p>
                <h3 className="text-3xl font-bold text-gray-900">{value}</h3>
            </div>
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
                <Icon className="w-6 h-6 text-white" />
            </div>
        </div>
    );

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Tableau de Bord</h1>
                <p className="text-gray-500">Bienvenue dans l'espace d'administration.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard
                    title="En attente"
                    value={loading ? '-' : stats.pending}
                    icon={Users}
                    color="bg-orange-500"
                />
                <StatCard
                    title="Approuvés (Simulé)"
                    value="120"
                    icon={UserCheck}
                    color="bg-emerald-500"
                />
                <StatCard
                    title="Total Utilisateurs (Simulé)"
                    value="145"
                    icon={Activity}
                    color="bg-blue-500"
                />
            </div>

            <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl p-8 text-white shadow-lg relative overflow-hidden">
                <div className="relative z-10">
                    <h2 className="text-2xl font-bold mb-2">Gérez les inscriptions</h2>
                    <p className="text-blue-100 max-w-lg mb-6">
                        Vous avez {stats.pending} nouveaux utilisateurs en attente de validation.
                        Vérifiez leurs informations avant de leur donner accès à la plateforme.
                    </p>
                    <a
                        href="/admin/pending-users"
                        className="bg-white text-blue-600 px-6 py-3 rounded-xl font-semibold hover:bg-blue-50 transition-colors inline-block"
                    >
                        Voir les demandes
                    </a>
                </div>
                {/* Decoration */}
                <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
                <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-64 h-64 bg-black/10 rounded-full blur-3xl"></div>
            </div>
        </div>
    );
};

export default DashboardAdmin;

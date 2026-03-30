import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Check, X, Clock, User, Mail, GraduationCap } from 'lucide-react';

interface PendingUser {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
    createdAt: string;
}

const PendingUsers = () => {
    const [users, setUsers] = useState<PendingUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [actionLoading, setActionLoading] = useState<string | null>(null);

    useEffect(() => {
        fetchPendingUsers();
    }, []);

    const fetchPendingUsers = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            const response = await axios.get('http://localhost:3500/api/admin/pending-users', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUsers(response.data.users);
            setError('');
        } catch (err) {
            console.error('Erreur chargement utilisateurs:', err);
            setError('Impossible de charger les utilisateurs en attente.');
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (userId: string, status: 'approved' | 'rejected') => {
        try {
            setActionLoading(userId);
            const token = localStorage.getItem('token');
            await axios.put(
                `http://localhost:3500/api/admin/user-status/${userId}`,
                { status },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            // Retirer l'utilisateur de la liste
            setUsers(prev => prev.filter(u => u._id !== userId));

        } catch (err) {
            console.error(`Erreur lors de l'action ${status}:`, err);
            alert(`Erreur lors de la mise à jour du statut.`);
        } finally {
            setActionLoading(null);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-gray-900">Utilisateurs en attente</h1>
                <div className="px-4 py-2 bg-blue-100 text-blue-800 rounded-full font-medium text-sm">
                    {users.length} demande{users.length !== 1 ? 's' : ''}
                </div>
            </div>

            {error && (
                <div className="bg-red-50 text-red-700 p-4 rounded-xl border border-red-200">
                    {error}
                </div>
            )}

            {users.length === 0 ? (
                <div className="bg-white rounded-2xl shadow-sm p-12 text-center text-gray-500">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Check className="w-8 h-8 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900">Aucune demande en attente</h3>
                    <p>Tous les utilisateurs ont été traités.</p>
                </div>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {users.map((user) => (
                        <div key={user._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
                            <div className="p-5 space-y-4">
                                <div className="flex items-start justify-between">
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${user.role === 'Etudiant' ? 'bg-blue-100 text-blue-600' : 'bg-emerald-100 text-emerald-600'}`}>
                                        {user.role === 'Etudiant' ? <GraduationCap size={20} /> : <User size={20} />}
                                    </div>
                                    <span className="text-xs font-medium text-gray-500 flex items-center gap-1 bg-gray-50 px-2 py-1 rounded-md">
                                        <Clock size={12} />
                                        {new Date(user.createdAt).toLocaleDateString()}
                                    </span>
                                </div>

                                <div>
                                    <h3 className="font-bold text-gray-900 truncate">
                                        {user.firstName} {user.lastName}
                                    </h3>
                                    <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                                        <Mail size={14} />
                                        <span className="truncate">{user.email}</span>
                                    </div>
                                    <div className="mt-2 inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                        {user.role}
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 pt-2">
                                    <button
                                        onClick={() => handleStatusUpdate(user._id, 'approved')}
                                        disabled={!!actionLoading}
                                        className="flex-1 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white py-2 rounded-lg text-sm font-medium transition-all shadow-sm hover:shadow active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
                                    >
                                        {actionLoading === user._id ? (
                                            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        ) : (
                                            <>
                                                <Check size={16} /> Accepter
                                            </>
                                        )}
                                    </button>
                                    <button
                                        onClick={() => handleStatusUpdate(user._id, 'rejected')}
                                        disabled={!!actionLoading}
                                        className="flex-1 bg-white border border-red-200 text-red-600 hover:bg-red-50 py-2 rounded-lg text-sm font-medium transition-all hover:border-red-300 disabled:opacity-50 flex items-center justify-center gap-2"
                                    >
                                        <X size={16} /> Refuser
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default PendingUsers;

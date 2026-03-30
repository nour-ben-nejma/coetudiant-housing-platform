import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, MapPin, Save, Shield, School, Settings, Home, Lock, ChevronRight, Edit3, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import axios from 'axios';
import { useTheme } from '../Contexts/ThemeContext.tsx';

export default function Profile() {
    const [user, setUser] = useState<any>(null);
    const [roleData, setRoleData] = useState<any>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const { t } = useTheme();

    // Form states
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phoneNumber: '',
        city: '',
        password: '' // Optional for update
    });

    // Student specific form data
    const [studentData, setStudentData] = useState({
        faculteNom: '', // Read-only mostly or selectable
        fieldOfStudy: '',
        budgetMax: 500,
        distanceMax: 5
    });

    const [faculties, setFaculties] = useState<any[]>([]);

    useEffect(() => {
        fetchProfile();
        fetchFaculties();
    }, []);

    const fetchProfile = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) return;

            const response = await axios.get('http://localhost:3500/api/profile', {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (response.data.success) {
                const { user, roleData } = response.data;
                setUser(user);
                setRoleData(roleData);

                // Init form
                setFormData({
                    firstName: user.firstName || '',
                    lastName: user.lastName || '',
                    email: user.email || '',
                    phoneNumber: user.phoneNumber || '',
                    city: user.city || '',
                    password: ''
                });

                if (user.role === 'Etudiant' && roleData) {
                    setStudentData({
                        faculteNom: roleData.faculte?.nom || '',
                        fieldOfStudy: roleData.fieldOfStudy || '',
                        budgetMax: roleData.preferences?.budgetMax || 500,
                        distanceMax: roleData.preferences?.distanceMax || 5
                    });
                }
            }
        } catch (error) {
            console.error('Erreur chargement profil:', error);
            Swal.fire('Erreur', 'Impossible de charger le profil', 'error');
        } finally {
            setLoading(false);
        }
    };

    const fetchFaculties = async () => {
        try {
            const response = await axios.get('http://localhost:3500/api/auth/facultes');
            if (response.data.success) {
                setFaculties(response.data.facultes);
            }
        } catch (error) {
            console.error("Erreur chargement facultés", error);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleStudentChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setStudentData({ ...studentData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');

            // Build payload
            const payload: any = { ...formData };

            // Add student specific data if applicable
            if (user.role === 'Etudiant') {
                const currentFaculte = roleData?.faculte || null;
                const currentPreferences = roleData?.preferences || {};

                payload.faculte = currentFaculte;

                if (studentData.faculteNom && (!currentFaculte || studentData.faculteNom !== currentFaculte.nom)) {
                    const selectedFac = faculties.find(f => f.nom === studentData.faculteNom);
                    if (selectedFac) {
                        payload.faculte = selectedFac;
                    }
                }

                payload.fieldOfStudy = studentData.fieldOfStudy;
                payload.preferences = {
                    ...currentPreferences,
                    budgetMax: Number(studentData.budgetMax),
                    distanceMax: Number(studentData.distanceMax)
                };
            }

            const response = await axios.put('http://localhost:3500/api/profile', payload, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (response.data.success) {
                setUser(response.data.user);
                setRoleData(response.data.roleData);
                setIsEditing(false);
                setFormData(prev => ({ ...prev, password: '' }));
                Swal.fire({
                    icon: 'success',
                    title: 'Profil mis à jour',
                    text: 'Vos informations ont été enregistrées.',
                    confirmButtonColor: '#1A5632'
                });
            }

        } catch (error: any) {
            console.error('Erreur mise à jour:', error);
            Swal.fire('Erreur', error.response?.data?.message || 'Erreur lors de la mise à jour', 'error');
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#F7F7F7] flex items-center justify-center">
                <div className="animate-spin w-8 h-8 border-2 border-airbnb-green border-t-transparent rounded-full"></div>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="min-h-screen bg-[#F7F7F7] flex items-center justify-center">
                <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center shadow-sm max-w-sm">
                    <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-100">
                        <User className="w-6 h-6 text-gray-300" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-1">Profil introuvable</h3>
                    <p className="text-gray-500 text-sm">Veuillez vous reconnecter.</p>
                </div>
            </div>
        );
    }

    const initials = `${user.firstName?.charAt(0) || ''}${user.lastName?.charAt(0) || ''}`.toUpperCase() || 'U';
    const roleLabel = user.role === 'Proprietaire' ? 'Propriétaire' : user.role === 'Etudiant' ? 'Étudiant' : user.role;

    return (
        <div className="min-h-screen bg-[#F7F7F7] py-8 px-4 sm:px-6 lg:px-8 font-sans">
            <div className="max-w-3xl mx-auto">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-8">
                    <div>
                        <User className="w-6 h-6 text-airbnb-green" />

                        <h1 className="text-3xl md:text-4xl font-semibold text-gray-900 tracking-tight mb-1">Mon Profil</h1>
                        <p className="text-gray-500 text-base">Consultez et modifiez vos informations personnelles.</p>
                    </div>
                    {!isEditing ? (
                        <button onClick={() => setIsEditing(true)}
                            className="flex items-center gap-2 px-5 py-2.5 bg-gray-900 text-white rounded-lg hover:bg-black transition-colors text-sm font-medium flex-shrink-0">
                            <Edit3 className="w-4 h-4" /> Modifier le profil
                        </button>
                    ) : (
                        <button onClick={() => { setIsEditing(false); setFormData(prev => ({ ...prev, password: '' })); }}
                            className="flex items-center gap-2 px-5 py-2.5 bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium flex-shrink-0">
                            <X className="w-4 h-4" /> Annuler
                        </button>
                    )}
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Identity Banner Card */}
                    <div className="bg-white rounded-2xl border border-gray-200/60 overflow-hidden shadow-sm">
                        <div className="h-24 bg-airbnb-green relative">
                            <div className="absolute -bottom-10 left-6">
                                <div className="w-20 h-20 bg-white rounded-2xl shadow-md flex items-center justify-center text-airbnb-green font-bold text-2xl border-4 border-white">
                                    {initials}
                                </div>
                            </div>
                            <div className="absolute bottom-3 right-5">
                                <span className="text-xs font-medium text-white/80 bg-white/20 px-3 py-1 rounded-full backdrop-blur-sm">{roleLabel}</span>
                            </div>
                        </div>
                        <div className="pt-14 pb-6 px-6">
                            <h2 className="text-xl font-semibold text-gray-900">{user.firstName} {user.lastName}</h2>
                            <p className="text-sm text-gray-500 flex items-center gap-1.5 mt-1">
                                <Mail className="w-3.5 h-3.5" /> {user.email}
                                {user.city && <><span className="mx-1">·</span><MapPin className="w-3.5 h-3.5" /> {user.city}</>}
                            </p>
                        </div>
                    </div>

                    {/* Personal Info */}
                    <div className="bg-white rounded-2xl border border-gray-200/60 shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
                            <User className="w-4 h-4 text-airbnb-green" />
                            <h3 className="text-sm font-semibold text-gray-900">Informations personnelles</h3>
                        </div>
                        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wide">Prénom</label>
                                <input type="text" name="firstName" disabled={!isEditing} value={formData.firstName} onChange={handleChange}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-airbnb-green/30 focus:border-airbnb-green transition-colors disabled:bg-[#F9FAFB] disabled:text-gray-600 disabled:cursor-default" />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wide">Nom</label>
                                <input type="text" name="lastName" disabled={!isEditing} value={formData.lastName} onChange={handleChange}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-airbnb-green/30 focus:border-airbnb-green transition-colors disabled:bg-[#F9FAFB] disabled:text-gray-600 disabled:cursor-default" />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wide">Email</label>
                                <div className="relative">
                                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                    <input type="email" disabled value={formData.email} className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-500 bg-[#F9FAFB] cursor-not-allowed" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wide">Téléphone</label>
                                <div className="relative">
                                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                    <input type="tel" name="phoneNumber" disabled={!isEditing} value={formData.phoneNumber} onChange={handleChange} placeholder="+216 23 456 789"
                                        className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-airbnb-green/30 focus:border-airbnb-green transition-colors disabled:bg-[#F9FAFB] disabled:text-gray-600 disabled:cursor-default" />
                                </div>
                            </div>
                            <div className="sm:col-span-2">
                                <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wide">Ville</label>
                                <div className="relative">
                                    <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                    <input type="text" name="city" disabled={!isEditing} value={formData.city} onChange={handleChange} placeholder="Ex: Tunis, Sfax..."
                                        className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-airbnb-green/30 focus:border-airbnb-green transition-colors disabled:bg-[#F9FAFB] disabled:text-gray-600 disabled:cursor-default" />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Password (shown only when editing) */}
                    {isEditing && (
                        <div className="bg-white rounded-2xl border border-gray-200/60 shadow-sm overflow-hidden">
                            <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
                                <Lock className="w-4 h-4 text-airbnb-green" />
                                <h3 className="text-sm font-semibold text-gray-900">Changer le mot de passe</h3>
                            </div>
                            <div className="p-6">
                                <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wide">Nouveau mot de passe</label>
                                <input type="password" name="password" value={formData.password} onChange={handleChange} placeholder="Laisser vide pour ne pas changer"
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-airbnb-green/30 focus:border-airbnb-green transition-colors" />
                            </div>
                        </div>
                    )}

                    {/* Student section */}
                    {user.role === 'Etudiant' && (
                        <div className="bg-white rounded-2xl border border-gray-200/60 shadow-sm overflow-hidden">
                            <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
                                <School className="w-4 h-4 text-airbnb-green" />
                                <h3 className="text-sm font-semibold text-gray-900">Informations académiques</h3>
                            </div>
                            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
                                <div className="sm:col-span-2">
                                    <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wide">Faculté</label>
                                    <select name="faculteNom" disabled={!isEditing} value={studentData.faculteNom} onChange={handleStudentChange}
                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-airbnb-green/30 focus:border-airbnb-green transition-colors disabled:bg-[#F9FAFB] disabled:text-gray-600 disabled:cursor-default">
                                        <option value="">Sélectionnez une faculté</option>
                                        {faculties.map((fac, index) => (
                                            <option key={fac._id || fac.id || index} value={fac.nom}>{fac.nom} - {fac.ville}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wide">Filière</label>
                                    <input type="text" name="fieldOfStudy" disabled={!isEditing} value={studentData.fieldOfStudy} onChange={handleStudentChange} placeholder="Ex: Informatique..."
                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-airbnb-green/30 focus:border-airbnb-green transition-colors disabled:bg-[#F9FAFB] disabled:text-gray-600 disabled:cursor-default" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wide">Budget max (TND/mois)</label>
                                    <input type="number" name="budgetMax" disabled={!isEditing} value={studentData.budgetMax} onChange={handleStudentChange}
                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-airbnb-green/30 focus:border-airbnb-green transition-colors disabled:bg-[#F9FAFB] disabled:text-gray-600 disabled:cursor-default" />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wide">Distance max (km)</label>
                                    <input type="number" name="distanceMax" disabled={!isEditing} value={studentData.distanceMax} onChange={handleStudentChange}
                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-airbnb-green/30 focus:border-airbnb-green transition-colors disabled:bg-[#F9FAFB] disabled:text-gray-600 disabled:cursor-default" />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Save */}
                    {isEditing && (
                        <div className="flex justify-end">
                            <button type="submit" className="flex items-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-xl hover:bg-black transition-colors text-sm font-medium shadow-sm">
                                <Save className="w-4 h-4" /> Enregistrer les modifications
                            </button>
                        </div>
                    )}
                </form>
            </div>
        </div>
    );
}

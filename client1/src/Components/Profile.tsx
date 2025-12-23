import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, MapPin, Save, Shield, School, Settings, Home } from 'lucide-react';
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
                // Handle case where roleData might be null (first time profile)
                const currentFaculte = roleData?.faculte || null;
                const currentPreferences = roleData?.preferences || {};

                payload.faculte = currentFaculte;

                // If user changed faculty name, try to find the new faculty object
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
                setFormData(prev => ({ ...prev, password: '' })); // Clear password
                Swal.fire({
                    icon: 'success',
                    title: 'Profil mis à jour',
                    text: 'Vos informations ont été enregistrées.',
                    confirmButtonColor: '#3B82F6'
                });
            }

        } catch (error: any) {
            console.error('Erreur mise à jour:', error);
            Swal.fire('Erreur', error.response?.data?.message || 'Erreur lors de la mise à jour', 'error');
        }
    };

    if (loading) return <div className="p-8 text-center"><div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto"></div></div>;
    if (!user) return <div className="p-8 text-center text-red-500">Utilisateur non trouvé</div>;

    return (
        <div className="max-w-4xl mx-auto p-6 animate-fade-in">
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-900">{t.profile}</h1>
                <p className="text-gray-500">{t.personalInfo}</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                {/* Header */}
                <div className="h-32 bg-gradient-to-r from-blue-500 to-indigo-600 relative">
                    <div className="absolute -bottom-12 left-8">
                        <div className="w-24 h-24 bg-white rounded-full p-1 shadow-lg">
                            <div className="w-full h-full bg-gray-100 rounded-full flex items-center justify-center text-gray-500 font-bold text-3xl">
                                {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="pt-16 pb-8 px-8">
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">{user.firstName} {user.lastName}</h2>
                            <div className="flex items-center gap-2 text-gray-500 text-sm mt-1">
                                <Shield size={14} className="text-blue-500" />
                                <span className="capitalize font-medium">{user.role}</span>
                                {user.city && <span className="flex items-center gap-1"><MapPin size={12} /> {user.city}</span>}
                            </div>
                        </div>
                        <button
                            type="button" // Important pour ne pas submit si dans form
                            onClick={() => setIsEditing(!isEditing)}
                            className={`px-4 py-2 rounded-lg font-medium transition-colors ${isEditing
                                ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                : 'bg-blue-600 text-white hover:bg-blue-700'
                                }`}
                        >
                            {isEditing ? t.cancel : t.updateProfile}
                        </button>
                    </div>

                    <form onSubmit={handleSubmit}>
                        {/* Section Personnelle */}
                        <div className="mb-8">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                                <User size={20} /> {t.personalInfo}
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-50 p-6 rounded-xl border border-gray-100">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">{t.firstName}</label>
                                    <input
                                        type="text"
                                        name="firstName"
                                        disabled={!isEditing}
                                        value={formData.firstName}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-gray-100 disabled:text-gray-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">{t.lastName}</label>
                                    <input
                                        type="text"
                                        name="lastName"
                                        disabled={!isEditing}
                                        value={formData.lastName}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-gray-100 disabled:text-gray-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">{t.email}</label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                        <input
                                            type="email"
                                            name="email"
                                            disabled={true} // Email changement pas permis facilement
                                            value={formData.email}
                                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-500 cursor-not-allowed"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">{t.phone}</label>
                                    <div className="relative">
                                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                        <input
                                            type="tel"
                                            name="phoneNumber"
                                            disabled={!isEditing}
                                            value={formData.phoneNumber}
                                            onChange={handleChange}
                                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-gray-100 disabled:text-gray-500"
                                        />
                                    </div>
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">{t.city}</label>
                                    <div className="relative">
                                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                        <input
                                            type="text"
                                            name="city"
                                            disabled={!isEditing}
                                            value={formData.city}
                                            onChange={handleChange}
                                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-gray-100 disabled:text-gray-500"
                                        />
                                    </div>
                                </div>
                                {isEditing && (
                                    <div className="md:col-span-2 mt-2 pt-4 border-t border-gray-200">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Nouveau mot de passe (Laisser vide pour ne pas changer)</label>
                                        <input
                                            type="password"
                                            name="password"
                                            value={formData.password}
                                            onChange={handleChange}
                                            placeholder="••••••••"
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                        />
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Section Étudiant */}
                        {user.role === 'Etudiant' && (
                            <div className="mb-8">
                                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                                    <School size={20} /> {t.studentInfo}
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-blue-50 p-6 rounded-xl border border-blue-100">
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">{t.faculty}</label>
                                        <select
                                            name="faculteNom"
                                            disabled={!isEditing}
                                            value={studentData.faculteNom}
                                            onChange={handleStudentChange}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-gray-100 disabled:text-gray-500"
                                        >
                                            <option value="">Sélectionnez une faculté</option>
                                            {faculties.map((fac, index) => (
                                                <option key={fac._id || fac.id || index} value={fac.nom}>{fac.nom} - {fac.ville}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">{t.fieldOfStudy}</label>
                                        <input
                                            type="text"
                                            name="fieldOfStudy"
                                            disabled={!isEditing}
                                            value={studentData.fieldOfStudy}
                                            onChange={handleStudentChange}
                                            placeholder="Ex: Informatique, Médecine..."
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-gray-100 disabled:text-gray-500"
                                        />
                                    </div>

                                    <div className="md:col-span-2 pt-2">
                                        <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2"><Settings size={16} /> Préférences de Recherche</h4>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">{t.budget}</label>
                                                <input
                                                    type="number"
                                                    name="budgetMax"
                                                    disabled={!isEditing}
                                                    value={studentData.budgetMax}
                                                    onChange={handleStudentChange}
                                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-gray-100 disabled:text-gray-500"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Distance Max (km)</label>
                                                <input
                                                    type="number"
                                                    name="distanceMax"
                                                    disabled={!isEditing}
                                                    value={studentData.distanceMax}
                                                    onChange={handleStudentChange}
                                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-gray-100 disabled:text-gray-500"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {isEditing && (
                            <div className="flex justify-end pt-4 border-t border-gray-100">
                                <button
                                    type="submit"
                                    className="px-8 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-all shadow-md hover:shadow-lg flex items-center gap-2"
                                >
                                    <Save size={20} />
                                    {t.save}
                                </button>
                            </div>
                        )}
                    </form>
                </div>
            </div>

            <style>{`
          @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
          .animate-fade-in { animation: fadeIn 0.4s ease-out; }
      `}</style>
        </div>
    );
}

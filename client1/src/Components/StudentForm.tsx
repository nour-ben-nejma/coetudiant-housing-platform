import { useState, useEffect, useRef } from 'react';
import { 
  GraduationCap, 
  User, 
  Mail, 
  Phone, 
  Calendar, 
  CreditCard, 
  Lock, 
  MapPin, 
  BookOpen, 
  Clock, 
  Car,
  Search,
  DollarSign,
  Home,
  Maximize,
  Bed
} from 'lucide-react';

interface FaculteOption {
  value: number;
  label: string;
  nom: string;
  universite: string;
  ville: string;
  coords: [number, number];
}

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  birthDate: string;
  cin: string;
  password: string;
  city: string;
  faculteId: string;
  fieldOfStudy: string;
  
  // Objet faculté complet
  faculte?: {
    id: number;
    nom: string;
    universite: string;
    ville: string;
    coords: [number, number];
  };
  
  // Préférences
  budgetMax: number;
  distanceMax: number;
  modeTransport: 'pieds' | 'velo' | 'transport' | 'voiture';
  typeLogement: string[];
  chambresMin: number;
  surfaceMin: number;
  avecMeuble: boolean;
}

function StudentForm() {
  const [loading, setLoading] = useState(false);
  const [loadingFacultes, setLoadingFacultes] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [facultes, setFacultes] = useState<FaculteOption[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredFacultes, setFilteredFacultes] = useState<FaculteOption[]>([]);
  const [showFacultesDropdown, setShowFacultesDropdown] = useState(false);

  const [formData, setFormData] = useState<FormData>({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    birthDate: '',
    cin: '',
    password: '',
    city: '',
    faculteId: '',
    fieldOfStudy: '',
    faculte: undefined,
    
    // Préférences
    budgetMax: 500,
    distanceMax: 5,
    modeTransport: 'transport',
    typeLogement: ['Studio', 'Appartement'],
    chambresMin: 1,
    surfaceMin: 20,
    avecMeuble: false
  });

  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Charger les facultés au démarrage
  useEffect(() => {
    loadFacultes();
  }, []);

  // Gestion du clic en dehors du dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowFacultesDropdown(false);
      }
    };
    
    if (showFacultesDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showFacultesDropdown]);

  // Filtrer les facultés selon la recherche
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredFacultes(facultes.slice(0, 10));
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = facultes.filter(faculte =>
        faculte.label.toLowerCase().includes(query) ||
        faculte.nom.toLowerCase().includes(query) ||
        faculte.ville.toLowerCase().includes(query)
      ).slice(0, 10);
      setFilteredFacultes(filtered);
    }
  }, [searchQuery, facultes]);

  const loadFacultes = async () => {
    try {
      setLoadingFacultes(true);
      
      // Fallback data - données locales avec coordonnées
      const fallbackFacultes: FaculteOption[] = [
        { 
          value: 1, 
          label: 'Faculté de Médecine de Tunis - Université de Tunis El Manar (Tunis)', 
          nom: 'Faculté de Médecine de Tunis', 
          universite: 'Université de Tunis El Manar', 
          ville: 'Tunis',
          coords: [10.1815, 36.8009]
        },
        { 
          value: 2, 
          label: 'Faculté de Médecine Dentaire de Tunis - Université de Tunis El Manar (Tunis)', 
          nom: 'Faculté de Médecine Dentaire de Tunis', 
          universite: 'Université de Tunis El Manar', 
          ville: 'Tunis',
          coords: [10.1778, 36.8022]
        },
        { 
          value: 3, 
          label: 'Faculté de Pharmacie de Tunis - Université de Tunis El Manar (Tunis)', 
          nom: 'Faculté de Pharmacie de Tunis', 
          universite: 'Université de Tunis El Manar', 
          ville: 'Tunis',
          coords: [10.1756, 36.7998]
        },
        { 
          value: 4, 
          label: 'Faculté des Sciences de Tunis - Université de Tunis El Manar (Tunis)', 
          nom: 'Faculté des Sciences de Tunis', 
          universite: 'Université de Tunis El Manar', 
          ville: 'Tunis',
          coords: [10.1734, 36.8031]
        },
        { 
          value: 5, 
          label: 'Institut Supérieur de Biotechnologie de Monastir - Université de Tunis El Manar (Monastir)', 
          nom: 'Institut Supérieur de Biotechnologie de Monastir', 
          universite: 'Université de Tunis El Manar', 
          ville: 'Monastir',
          coords: [10.8312, 35.7770]
        },
        { 
          value: 6, 
          label: 'Faculté des Sciences Economiques et de Gestion de Nabeul - Université de Carthage (Nabeul)', 
          nom: 'Faculté des Sciences Economiques et de Gestion de Nabeul', 
          universite: 'Université de Carthage', 
          ville: 'Nabeul',
          coords: [10.7333, 36.4561]
        },
        { 
          value: 7, 
          label: 'Faculté des Sciences Juridiques, Politiques et Sociales de Tunis - Université de Carthage (Tunis)', 
          nom: 'Faculté des Sciences Juridiques, Politiques et Sociales de Tunis', 
          universite: 'Université de Carthage', 
          ville: 'Tunis',
          coords: [10.1643, 36.8065]
        },
        { 
          value: 8, 
          label: 'Ecole Polytechnique de Tunisie - Université de Carthage (La Marsa)', 
          nom: 'Ecole Polytechnique de Tunisie', 
          universite: 'Université de Carthage', 
          ville: 'La Marsa',
          coords: [10.3227, 36.8776]
        },
        { 
          value: 9, 
          label: 'Faculté des Lettres, des Arts et des Humanités - Université de La Manouba (La Manouba)', 
          nom: 'Faculté des Lettres, des Arts et des Humanités', 
          universite: 'Université de La Manouba', 
          ville: 'La Manouba',
          coords: [10.0956, 36.8074]
        },
        { 
          value: 10, 
          label: 'Ecole Nationale des Sciences de l\'Informatique - Université de La Manouba (La Manouba)', 
          nom: 'Ecole Nationale des Sciences de l\'Informatique', 
          universite: 'Université de La Manouba', 
          ville: 'La Manouba',
          coords: [10.0967, 36.8062]
        },
      ];

      // Essaie d'abord l'API
      try {
        const response = await fetch("http://localhost:3500/api/auth/facultes");
        
        if (response.ok) {
          const contentType = response.headers.get('content-type');
          
          if (contentType && contentType.includes('application/json')) {
            const data = await response.json();
            
            if (data.success && data.facultes) {
              console.log(`✅ ${data.facultes.length} facultés chargées depuis l'API`);
              
              // Formater les données de l'API
              const formattedFacultes = data.facultes.map((f: any) => ({
                value: f.value || f.id,
                label: f.label || `${f.nom} - ${f.universite} (${f.ville})`,
                nom: f.nom,
                universite: f.universite,
                ville: f.ville,
                coords: f.coords || [0, 0] // Valeur par défaut si non fournie
              }));
              
              setFacultes(formattedFacultes);
              setFilteredFacultes(formattedFacultes.slice(0, 10));
              return;
            }
          }
        }
      } catch (apiError) {
        console.warn('API non disponible, utilisation des données locales');
      }
      
      // Utiliser les données locales
      setFacultes(fallbackFacultes);
      setFilteredFacultes(fallbackFacultes.slice(0, 10));
      
    } catch (err) {
      console.error('Erreur:', err);
      setError('Impossible de charger la liste des facultés');
    } finally {
      setLoadingFacultes(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checkbox = e.target as HTMLInputElement;
      if (name === 'avecMeuble') {
        setFormData(prev => ({ ...prev, [name]: checkbox.checked }));
      } else if (name.startsWith('typeLogement-')) {
        const logementType = name.replace('typeLogement-', '');
        setFormData(prev => {
          const newTypes = checkbox.checked
            ? [...prev.typeLogement, logementType]
            : prev.typeLogement.filter(type => type !== logementType);
          return { ...prev, typeLogement: newTypes };
        });
      }
    } else if (type === 'number') {
      setFormData(prev => ({ ...prev, [name]: parseFloat(value) || 0 }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleFaculteSelect = (faculte: FaculteOption) => {
    setFormData(prev => ({ 
      ...prev, 
      faculteId: faculte.value.toString(),
      faculte: {
        id: faculte.value,
        nom: faculte.nom,
        universite: faculte.universite,
        ville: faculte.ville,
        coords: faculte.coords
      }
    }));
    setSearchQuery(faculte.label);
    setShowFacultesDropdown(false);
    
    // Remettre le focus sur l'input
    if (searchInputRef.current) {
      searchInputRef.current.focus();
    }
  };

  const handleSearchFocus = () => {
    setShowFacultesDropdown(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setError('');
  setSuccess(false);
  setLoading(true);

  // Validation
  if (!formData.faculte || !formData.faculteId) {
    setError('Veuillez sélectionner une faculté');
    setLoading(false);
    return;
  }

  // Validation des coordonnées
  if (!formData.faculte.coords || formData.faculte.coords.length !== 2) {
    setError('Coordonnées de la faculté invalides');
    setLoading(false);
    return;
  }

  try {
    const response = await fetch("http://localhost:3500/auth/registration/etudiant", {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        // Informations utilisateur
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phoneNumber: formData.phoneNumber,
        birthDate: formData.birthDate,
        cin: formData.cin,
        password: formData.password,
        city: formData.city,
        fieldOfStudy: formData.fieldOfStudy,
        
        // Informations étudiant
        faculte: {
          id: formData.faculte.id,
          nom: formData.faculte.nom,
          universite: formData.faculte.universite,
          ville: formData.faculte.ville,
          coords: formData.faculte.coords
        },
        
        // Préférences
        preferences: {
          budgetMax: Number(formData.budgetMax),
          distanceMax: Number(formData.distanceMax),
          modeTransport: formData.modeTransport,
          typeLogement: formData.typeLogement,
          chambresMin: Number(formData.chambresMin),
          surfaceMin: Number(formData.surfaceMin),
          avecMeuble: formData.avecMeuble
        }
      }),
    });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message || "Erreur d'inscription");
      }

      setSuccess(true);
      // Réinitialiser le formulaire
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        phoneNumber: '',
        birthDate: '',
        cin: '',
        password: '',
        city: '',
        faculteId: '',
        fieldOfStudy: '',
        faculte: undefined,
        budgetMax: 500,
        distanceMax: 5,
        modeTransport: 'transport',
        typeLogement: ['Studio', 'Appartement'],
        chambresMin: 1,
        surfaceMin: 20,
        avecMeuble: false
      });
      setSearchQuery('');
    }
    catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Une erreur inattendue s'est produite");
      }
    }
    finally {
      setLoading(false);
    }
  };

  const logementTypes = ['Studio', 'Appartement', 'Maison', 'Chambre', 'Colocation'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">

          {/* En-tête */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-800 px-8 py-12 text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-white/10 backdrop-blur-sm rounded-2xl mb-4">
              <GraduationCap className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-white mb-2">Inscription Étudiant</h1>
            <p className="text-blue-100 text-lg">Créez votre profil en quelques minutes</p>
          </div>

          <div className="px-8 py-10">
            {error && (
              <div className="mb-6 bg-red-50 border-l-4 border-red-500 text-red-800 px-6 py-4 rounded-r-lg flex items-start gap-3">
                <div className="flex-shrink-0 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center text-xs font-bold mt-0.5">!</div>
                <div className="flex-1">{error}</div>
              </div>
            )}

            {success && (
              <div className="mb-6 bg-green-50 border-l-4 border-green-500 text-green-800 px-6 py-4 rounded-r-lg flex items-start gap-3">
                <div className="flex-shrink-0 w-5 h-5 rounded-full bg-green-500 text-white flex items-center justify-center text-xs font-bold mt-0.5">✓</div>
                <div className="flex-1">
                  Inscription réussie ! Votre profil a été créé avec succès.
                  <div className="mt-2 text-sm text-green-700">
                    Vous serez redirigé vers la recherche de logements dans quelques secondes...
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-8">

              {/* Informations personnelles */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <User className="w-5 h-5 text-blue-600" />
                  Informations personnelles
                </h3>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Prénom</label>
                    <input
                      type="text"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition outline-none"
                      placeholder="Flen"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Nom</label>
                    <input
                      type="text"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition outline-none"
                      placeholder="Fouleni"
                    />
                  </div>
                </div>
              </div>

              {/* Contact */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Mail className="w-5 h-5 text-blue-600" />
                  Contact
                </h3>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Adresse email</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition outline-none"
                      placeholder="Flen.Fouleni@email.com"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Numéro de téléphone</label>
                    <input
                      type="tel"
                      name="phoneNumber"
                      value={formData.phoneNumber}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition outline-none"
                      placeholder="+216 XX XXX XXX"
                    />
                  </div>
                </div>
              </div>

              {/* Identification */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-blue-600" />
                  Identification
                </h3>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Date de naissance</label>
                    <input
                      type="date"
                      name="birthDate"
                      value={formData.birthDate}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Numéro CIN</label>
                    <input
                      type="text"
                      name="cin"
                      value={formData.cin}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition outline-none"
                      placeholder="AB123456"
                    />
                  </div>
                </div>
              </div>

              {/* Sécurité et Ville */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Lock className="w-5 h-5 text-blue-600" />
                  Sécurité
                </h3>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Mot de passe</label>
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      required
                      minLength={8}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition outline-none"
                      placeholder="••••••••"
                    />
                    <p className="mt-1 text-sm text-gray-500">Minimum 8 caractères</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Ville de résidence</label>
                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition outline-none"
                      placeholder="Bizerte"
                    />
                  </div>
                </div>
              </div>

              {/* Faculté */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-blue-600" />
                  Faculté d'étude
                </h3>
                <div className="relative">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Recherchez votre faculté *
                  </label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      ref={searchInputRef}
                      type="text"
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        if (!showFacultesDropdown) {
                          setShowFacultesDropdown(true);
                        }
                      }}
                      onFocus={handleSearchFocus}
                      placeholder="Recherchez votre faculté..."
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition outline-none"
                      required
                    />
                  </div>
                  
                  {showFacultesDropdown && (
                    <div 
                      ref={dropdownRef}
                      className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-xl shadow-lg max-h-60 overflow-y-auto"
                    >
                      {loadingFacultes ? (
                        <div className="p-4 text-center text-gray-500">Chargement des facultés...</div>
                      ) : filteredFacultes.length === 0 ? (
                        <div className="p-4 text-center text-gray-500">Aucune faculté trouvée</div>
                      ) : (
                        filteredFacultes.map((faculte) => (
                          <button
                            key={faculte.value}
                            type="button"
                            onClick={() => handleFaculteSelect(faculte)}
                            className="w-full text-left px-4 py-3 hover:bg-blue-50 border-b border-gray-100 last:border-b-0 transition hover:translate-x-1"
                          >
                            <div className="font-medium text-gray-900 truncate">{faculte.label}</div>
                            <div className="text-xs text-gray-500 mt-1">
                              {faculte.ville} • Coordonnées: {faculte.coords[0].toFixed(4)}, {faculte.coords[1].toFixed(4)}
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  )}
                  
                  {formData.faculte && !showFacultesDropdown && (
                    <div className="mt-2 p-3 bg-blue-50 rounded-lg">
                      <div className="text-sm text-blue-800">
                        <span className="font-medium">Faculté sélectionnée :</span> {formData.faculte.nom}
                      </div>
                      <div className="text-xs text-blue-600 mt-1">
                        {formData.faculte.universite} • {formData.faculte.ville}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Domaine d'étude */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-blue-600" />
                  Domaine d'étude
                </h3>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Domaine d'étude (optionnel)</label>
                  <input
                    type="text"
                    name="fieldOfStudy"
                    value={formData.fieldOfStudy}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition outline-none"
                    placeholder="Informatique, Médecine, Droit..."
                  />
                </div>
              </div>

              {/* Préférences de logement */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Home className="w-5 h-5 text-blue-600" />
                  Préférences de logement
                </h3>
                
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Budget */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                      <DollarSign className="w-4 h-4" />
                      Budget maximum (DT/mois)
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="number"
                        name="budgetMax"
                        value={formData.budgetMax}
                        onChange={handleChange}
                        min="0"
                        max="10000"
                        step="50"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition outline-none"
                      />
                      <span className="text-sm font-medium text-gray-600 whitespace-nowrap">DT</span>
                    </div>
                  </div>

                  {/* Distance */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      Distance maximum
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="number"
                        name="distanceMax"
                        value={formData.distanceMax}
                        onChange={handleChange}
                        min="1"
                        max="50"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition outline-none"
                      />
                      <span className="text-sm font-medium text-gray-600 whitespace-nowrap">km</span>
                    </div>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6 mt-6">
                  {/* Chambres */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                      <Bed className="w-4 h-4" />
                      Nombre de chambres minimum
                    </label>
                    <input
                      type="number"
                      name="chambresMin"
                      value={formData.chambresMin}
                      onChange={handleChange}
                      min="0"
                      max="10"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition outline-none"
                    />
                  </div>

                  {/* Surface */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                      <Maximize className="w-4 h-4" />
                      Surface minimum (m²)
                    </label>
                    <input
                      type="number"
                      name="surfaceMin"
                      value={formData.surfaceMin}
                      onChange={handleChange}
                      min="0"
                      max="500"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition outline-none"
                    />
                  </div>
                </div>

                {/* Type de logement */}
                <div className="mt-6">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Types de logement acceptés
                  </label>
                  <div className="flex flex-wrap gap-3">
                    {logementTypes.map((type) => (
                      <label key={type} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          name={`typeLogement-${type}`}
                          checked={formData.typeLogement.includes(type)}
                          onChange={handleChange}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-sm text-gray-700">{type}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Meublé */}
                <div className="mt-6">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      name="avecMeuble"
                      checked={formData.avecMeuble}
                      onChange={handleChange}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm font-medium text-gray-700">Logement meublé uniquement</span>
                  </label>
                </div>
              </div>

              {/* Transport */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Car className="w-5 h-5 text-blue-600" />
                  Préférences de transport
                </h3>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Mode de transport préféré</label>
                  <select
                    name="modeTransport"
                    value={formData.modeTransport}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition outline-none appearance-none bg-white cursor-pointer"
                  >
                    <option value="pieds">À pied</option>
                    <option value="velo">Vélo</option>
                    <option value="transport">Transport public</option>
                    <option value="voiture">Voiture</option>
                  </select>
                </div>
              </div>

              {/* Bouton d'inscription */}
              <div className="pt-6">
                <button
                  type="submit"
                  disabled={loading || loadingFacultes || !formData.faculte}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold py-4 rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-0.5"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Inscription en cours...
                    </span>
                  ) : (
                    "Créer mon profil étudiant"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="text-center mt-8 text-sm text-gray-600">
          <p>
            Vous avez déjà un compte ?{' '}
            <a href="/auth" className="text-blue-600 hover:text-blue-700 font-semibold">
              Se connecter
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}

export default StudentForm;
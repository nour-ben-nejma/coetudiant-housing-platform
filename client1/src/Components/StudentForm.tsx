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
  Bed,
  Chrome,
  Facebook
} from 'lucide-react';
import facultesData from '../data/facultes_tunisienne.json';
import { auth, googleProvider, facebookProvider } from '../firebase';
import { signInWithPopup } from 'firebase/auth';

interface FaculteOption {
  value: number;
  label: string;
  nom: string;
  universite: string;
  ville: string;
  abbreviation?: string;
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
  cardNumber: string;
  faculteId: string;
  fieldOfStudy: string;
  verificationCode: string; // Nouveau champ

  // Objet faculté complet
  faculte?: {
    id: number;
    nom: string;
    universite: string;
    ville: string;
    abbreviation?: string;
    coords: [number, number];
  };

  // Préférences
  budgetMax: number;
  distanceMax: number;
  modeTransport: 'pieds' | 'velo' | 'transport' | 'voiture';
  typeLogement: string[];
  chambresMin: number;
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
  const [isSocialLogin, setIsSocialLogin] = useState(false);
  const [socialProvider, setSocialProvider] = useState('');
  const [socialToken, setSocialToken] = useState('');

  const [formData, setFormData] = useState<FormData>({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    birthDate: '',
    cin: '',
    password: '',
    city: '',
    cardNumber: '',
    faculteId: '',
    fieldOfStudy: '',
    verificationCode: '',
    faculte: undefined,

    // Préférences
    budgetMax: 500,
    distanceMax: 5,
    modeTransport: 'transport',
    typeLogement: ['Studio', 'Appartement'],
    chambresMin: 1,
    avecMeuble: false
  });

  const [otpSent, setOtpSent] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Charger les facultés au démarrage
  useEffect(() => {
    loadFacultes();
  }, []);

  // Timer pour renvoyer le code
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (resendTimer > 0) {
      timer = setInterval(() => setResendTimer(prev => prev - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [resendTimer]);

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
  // Filtrer les facultés selon la recherche
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredFacultes(facultes.slice(0, 100));
    } else {
      const queryTerms = searchQuery.toLowerCase().split(/\s+/).filter(t => t.length > 0);

      const filtered = facultes.filter(faculte => {
        const searchText = (
          faculte.label + ' ' +
          faculte.nom + ' ' +
          faculte.universite + ' ' +
          faculte.ville + ' ' +
          (faculte.abbreviation || '')
        ).toLowerCase();

        return queryTerms.every(term => searchText.includes(term));
      }).slice(0, 100);

      setFilteredFacultes(filtered);
    }
  }, [searchQuery, facultes]);

  const loadFacultes = async () => {
    try {
      setLoadingFacultes(true);

      // Adaptation pour la structure du serveur { facultes: [...], metadata: ... }
      // ou l'ancien format tableau [...]
      let rawData: any = facultesData;

      // Si c'est l'objet complet avec metadata
      if (facultesData && typeof facultesData === 'object' && 'facultes' in facultesData) {
        rawData = (facultesData as any).facultes;
      }

      if (!Array.isArray(rawData)) {
        console.error("Format de données inattendu pour les facultés");
        setFacultes([]);
        return;
      }

      const formattedFacultes: FaculteOption[] = rawData.map((f: any) => {
        // Gestion des abréviations (string ou array)
        let mainAbbreviation = '';
        if (Array.isArray(f.abreviations) && f.abreviations.length > 0) {
          mainAbbreviation = f.abreviations[0];
        } else if (f.abbreviation) {
          mainAbbreviation = f.abbreviation;
        }

        return {
          value: f.id,
          label: mainAbbreviation ? `${f.nom} (${mainAbbreviation})` : f.nom,
          nom: f.nom,
          universite: f.universite,
          ville: f.ville,
          abbreviation: mainAbbreviation,
          coords: f.coords
        };
      });

      setFacultes(formattedFacultes);
      setFilteredFacultes(formattedFacultes.slice(0, 100));

    } catch (err) {
      console.error('Erreur:', err);
      setError('Impossible de charger la liste des facultés');
    } finally {
      setLoadingFacultes(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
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
        abbreviation: faculte.abbreviation,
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

  const handleSendOTP = async () => {
    if (!formData.email) {
      setError('Veuillez saisir votre email avant de demander un code');
      return;
    }
    setError('');
    setSendingOtp(true);
    try {
      const response = await fetch("http://localhost:3500/auth/send-otp", {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email.toLowerCase() }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Erreur lors de l’envoi');

      setOtpSent(true);
      setResendTimer(60); // 1 minute avant de pouvoir renvoyer
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSendingOtp(false);
    }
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
          cardNumber: formData.cardNumber,
          fieldOfStudy: formData.fieldOfStudy,
          verificationCode: formData.verificationCode, // Ajout au body
          isFirebaseLogin: isSocialLogin,
          idToken: socialToken,

          // Informations étudiant
          faculte: {
            id: formData.faculte.id,
            nom: formData.faculte.nom,
            universite: formData.faculte.universite,
            ville: formData.faculte.ville,
            abbreviation: formData.faculte.abbreviation,
            coords: formData.faculte.coords
          },

          // Préférences
          preferences: {
            budgetMax: Number(formData.budgetMax),
            distanceMax: Number(formData.distanceMax),
            modeTransport: formData.modeTransport,
            typeLogement: formData.typeLogement,
            chambresMin: Number(formData.chambresMin),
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
        cardNumber: '',
        faculteId: '',
        fieldOfStudy: '',
        verificationCode: '',
        faculte: undefined,
        budgetMax: 500,
        distanceMax: 5,
        modeTransport: 'transport',
        typeLogement: ['Studio', 'Appartement'],
        chambresMin: 1,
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


  const handleSocialLogin = async (providerName: string) => {
    try {
      setError('');
      const provider = providerName === 'Google' ? googleProvider : facebookProvider;
      const result = await signInWithPopup(auth, provider);

      const socialEmail = result.user.email;
      if (!socialEmail) {
        throw new Error("Impossible de récupérer l'email via " + providerName);
      }

      // Extraction du prénom et nom depuis displayName (ex: "Jean Dupont")
      const displayName = result.user.displayName || '';
      const nameParts = displayName.split(' ');
      const firstName = nameParts[0] || '';
      const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : '';
      const token = await result.user.getIdToken();

      setIsSocialLogin(true);
      setSocialProvider(providerName);
      setSocialToken(token);
      setFormData(prev => ({
        ...prev,
        email: socialEmail,
        firstName: prev.firstName || firstName,
        lastName: prev.lastName || lastName,
        password: 'SocialLoginPassword123!',
        verificationCode: '000000'
      }));
    } catch (err: any) {
      console.error(err);
      if (err.code !== 'auth/popup-closed-by-user') {
        setError(err.message || `Une erreur est survenue lors de la connexion ${providerName}`);
      }
    }
  };

  return (
    <div className="min-h-screen bg-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">

          {/* En-tête */}
          <div className="bg-airbnb-green px-8 py-10 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-white/10 backdrop-blur-sm rounded-full mb-4">
              <GraduationCap className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">Inscription Étudiant</h1>
            <p className="text-gray-100 text-base">Créez votre profil en quelques minutes</p>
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

            {/* Social Buttons (Hidden if already continuing with Social) */}
            {!isSocialLogin ? (
              <>
                <div className="space-y-4 mb-8">
                  <button
                    type="button"
                    onClick={() => handleSocialLogin('Google')}
                    className="w-full flex items-center justify-between px-6 py-3 border border-gray-900 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <Chrome className="w-5 h-5 text-gray-700" />
                    <span className="font-semibold text-gray-900 flex-1 text-center">S'inscrire avec Google</span>
                    <div className="w-5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSocialLogin('Facebook')}
                    className="w-full flex items-center justify-between px-6 py-3 border border-gray-900 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <Facebook className="w-5 h-5 text-blue-600" />
                    <span className="font-semibold text-gray-900 flex-1 text-center">S'inscrire avec Facebook</span>
                    <div className="w-5" />
                  </button>
                </div>

                <div className="flex items-center my-8">
                  <div className="flex-1 border-t border-gray-300"></div>
                  <span className="px-4 text-xs text-gray-500 font-medium bg-white uppercase tracking-wide">Ou avec un e-mail</span>
                  <div className="flex-1 border-t border-gray-300"></div>
                </div>
              </>
            ) : (
              <div className="mb-8 p-4 bg-gray-50 rounded-xl border border-gray-200 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {socialProvider === 'Google' ? <Chrome className="w-6 h-6 text-gray-700" /> : <Facebook className="w-6 h-6 text-blue-600" />}
                  <div>
                    <p className="text-sm font-semibold text-gray-900">Connecté via {socialProvider}</p>
                    <p className="text-xs text-gray-500">{formData.email}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsSocialLogin(false)}
                  className="text-sm font-medium text-blue-600 hover:text-blue-700 underline"
                >
                  Modifier
                </button>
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

              {/* Contact (Email is hidden if social login) */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Mail className="w-5 h-5 text-blue-600" />
                  Contact
                </h3>
                <div className="grid md:grid-cols-2 gap-6">
                  {!isSocialLogin && (
                    <div className="flex flex-col gap-2">
                      <label className="block text-sm font-medium text-gray-700">Adresse email</label>
                      <div className="flex gap-2">
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          disabled={otpSent}
                          required
                          className={`flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition outline-none ${otpSent ? 'bg-gray-50 text-gray-400' : ''}`}
                          placeholder="Flen.Fouleni@email.com"
                        />
                        {!otpSent ? (
                          <button
                            type="button"
                            onClick={handleSendOTP}
                            disabled={sendingOtp || !formData.email}
                            className="px-4 py-3 bg-airbnb-green text-white font-bold text-xs rounded-xl hover:bg-airbnb-dark disabled:opacity-50 transition-all whitespace-nowrap"
                          >
                            {sendingOtp ? 'Envoi...' : 'Vérifier'}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => { setOtpSent(false); setFormData(p => ({ ...p, verificationCode: '' })) }}
                            className="px-4 py-3 bg-gray-100 text-gray-500 font-bold text-xs rounded-xl hover:bg-gray-200 transition-all"
                          >
                            Modifier
                          </button>
                        )}
                      </div>
                      {otpSent && (
                        <div className="mt-3 bg-blue-50 p-4 rounded-xl border border-blue-100 animate-in fade-in slide-in-from-top-2">
                          <label className="block text-xs font-bold text-blue-800 uppercase tracking-widest mb-2">Code reçu par email</label>
                          <input
                            type="text"
                            name="verificationCode"
                            value={formData.verificationCode}
                            onChange={handleChange}
                            required
                            maxLength={6}
                            className="w-full px-4 py-3 border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-mono text-center text-lg tracking-[1em]"
                            placeholder="000000"
                          />
                          <p className="mt-2 text-[10px] text-blue-600 font-medium">
                            {resendTimer > 0
                              ? `Renvoyer le code dans ${resendTimer}s`
                              : <button type="button" onClick={handleSendOTP} className="underline hover:text-blue-800">Renvoyer le code maintenant</button>
                            }
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  <div className={isSocialLogin ? "col-span-2 md:col-span-1" : ""}>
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
                    <label className="block text-sm font-medium text-gray-700 mb-2">Numéro de Carte Étudiant</label>
                    <input
                      type="text"
                      name="cardNumber"
                      value={formData.cardNumber}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition outline-none"
                      placeholder="N° Carte"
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
                </div>
              </div>

              {/* Sécurité et Ville */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Lock className="w-5 h-5 text-blue-600" />
                  Localisation {!isSocialLogin && '& Sécurité'}
                </h3>
                <div className="grid md:grid-cols-2 gap-6">
                  {!isSocialLogin && (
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
                  )}

                  <div className={isSocialLogin ? "col-span-2 md:col-span-1" : ""}>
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
                  className="w-full bg-airbnb-green hover:bg-airbnb-dark text-white font-semibold flex items-center justify-center h-14 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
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
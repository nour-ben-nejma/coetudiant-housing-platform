import { useState, useEffect } from 'react';
import { Home, MapPin, DollarSign, Maximize, BedDouble, Bath, Layers, X, Check, AlertCircle, Image as ImageIcon, ArrowRight } from 'lucide-react';

interface FormData {
  titre: string;
  description: string;
  prix: string;
  surface: string;
  nombrePieces: string;
  nombreChambres: string;
  nombreSallesDeBain: string;
  adresse: string;
  type: string;
  images: File[];
  localisation: {
    latitude: string;
    longitude: string;
  };
  equipements: string[];
}

interface Address {
  rue: string;
  ville: string;
  codePostal: string;
  pays?: string;
}

interface User {
  id: string;
  email: string;
  role: string;
}

const TYPES_PROPRIETE = [
  'Maison',
  'Appartement',
  'Studio',
  'Villa',
  'Duplex',
  'Loft'
];

const EQUIPEMENTS_DISPONIBLES = [
  'WiFi',
  'Parking',
  'Jardin',
  'Piscine',
  'Balcon',
  'Terrasse',
  'Climatisation',
  'Chauffage',
  'Cuisine équipée',
  'Lave-vaisselle',
  'Lave-linge',
  'Sèche-linge',
  'Ascenseur',
  'Cave',
  'Garage'
];

// Fonction pour parser l'adresse en composants
const parseAddress = (fullAddress: string): Address => {
  const parts = fullAddress.split(',');
  
  if (parts.length >= 3) {
    return {
      rue: parts[0].trim(),
      codePostal: parts[1].trim().split(' ')[0],
      ville: parts[1].trim().split(' ').slice(1).join(' '),
      pays: parts[2]?.trim() || 'France'
    };
  } else if (parts.length === 2) {
    return {
      rue: parts[0].trim(),
      codePostal: parts[1].trim().split(' ')[0],
      ville: parts[1].trim().split(' ').slice(1).join(' '),
      pays: 'France'
    };
  } else {
    return {
      rue: fullAddress.trim(),
      ville: '',
      codePostal: '',
      pays: 'France'
    };
  }
};

export default function AjouterMaison() {
  const [formData, setFormData] = useState<FormData>({
    titre: '',
    description: '',
    prix: '',
    surface: '',
    nombrePieces: '',
    nombreChambres: '',
    nombreSallesDeBain: '',
    adresse: '',
    type: '',
    images: [],
    localisation: {
      latitude: '',
      longitude: ''
    },
    equipements: []
  });

  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [user, setUser] = useState<User | null>(null);

  // Vérifier l'utilisateur connecté au chargement du composant
  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      try {
        setUser(JSON.parse(userData));
      } catch (error) {
        console.error('Erreur lors du parsing des données utilisateur:', error);
      }
    }
  }, []);

  // Fonctions pour l'upload d'images
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    handleFiles(files);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    handleFiles(files);
    e.target.value = '';
  };

  const handleFiles = (files: File[]) => {
    const imageFiles = files.filter(file => file.type.startsWith('image/'));
    
    if (imageFiles.length === 0) {
      setMessage({ type: 'error', text: 'Veuillez sélectionner des fichiers image valides' });
      return;
    }

    const oversizedFiles = imageFiles.filter(file => file.size > 5 * 1024 * 1024);
    if (oversizedFiles.length > 0) {
      setMessage({ type: 'error', text: `Certains fichiers sont trop volumineux (max 5MB)` });
      return;
    }

    setFormData(prev => ({
      ...prev,
      images: [...prev.images, ...imageFiles]
    }));

    imageFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreviews(prev => [...prev, e.target?.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleEquipementToggle = (equipement: string) => {
    setFormData(prev => ({
      ...prev,
      equipements: prev.equipements.includes(equipement)
        ? prev.equipements.filter(e => e !== equipement)
        : [...prev.equipements, equipement]
    }));
  };

  const handleLocalisationChange = (field: 'latitude' | 'longitude', value: string) => {
    setFormData(prev => ({
      ...prev,
      localisation: {
        ...prev.localisation,
        [field]: value
      }
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      if (!user) {
        setMessage({ type: 'error', text: 'Vous devez être connecté pour ajouter une maison' });
        setLoading(false);
        return;
      }

      const parsedAddress = parseAddress(formData.adresse);

      if (!parsedAddress.rue || !parsedAddress.ville || !parsedAddress.codePostal) {
        setMessage({ 
          type: 'error', 
          text: 'Veuillez entrer une adresse complète avec rue, code postal et ville (ex: "123 Rue de la Paix, 75001 Paris")' 
        });
        setLoading(false);
        return;
      }

      const formDataToSend = new FormData();
      formDataToSend.append('titre', formData.titre);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('prix', formData.prix);
      formDataToSend.append('surface', formData.surface);
      formDataToSend.append('nombrePieces', formData.nombrePieces);
      formDataToSend.append('nombreChambres', formData.nombreChambres);
      formDataToSend.append('nombreSallesDeBain', formData.nombreSallesDeBain);
      formDataToSend.append('adresse', JSON.stringify(parsedAddress));
      formDataToSend.append('type', formData.type);
      formDataToSend.append('equipements', JSON.stringify(formData.equipements));
      formDataToSend.append('proprietaireId', user.id);

      if (formData.localisation.latitude && formData.localisation.longitude) {
        formDataToSend.append('localisation', JSON.stringify({
          coordinates: [
            parseFloat(formData.localisation.longitude),
            parseFloat(formData.localisation.latitude)
          ]
        }));
      }

      formData.images.forEach((image) => {
        formDataToSend.append('images', image);
      });

      const token = localStorage.getItem('token');

      const response = await fetch('http://localhost:3500/home/registration', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formDataToSend
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Erreur lors de l\'ajout de la maison');
      }

      if (!result.success) {
        throw new Error(result.message || 'Erreur lors de l\'ajout de la maison');
      }

      setMessage({ type: 'success', text: result.message || 'Maison ajoutée avec succès!' });
      
      setTimeout(() => {
        setFormData({
          titre: '',
          description: '',
          prix: '',
          surface: '',
          nombrePieces: '',
          nombreChambres: '',
          nombreSallesDeBain: '',
          adresse: '',
          type: '',
          images: [],
          localisation: { latitude: '', longitude: '' },
          equipements: []
        });
        setImagePreviews([]);
        setCurrentStep(1);
      }, 1500);

    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Une erreur est survenue lors de l\'ajout de la maison'
      });
    } finally {
      setLoading(false);
    }
  };

  const isStep1Valid = formData.titre && formData.description && formData.prix && formData.type;
  const isStep2Valid = formData.surface && formData.nombrePieces && formData.nombreChambres !== '' && formData.nombreSallesDeBain !== '';
  const isStep3Valid = formData.adresse;

  const steps = [
    { id: 1, label: 'Infos', icon: Home },
    { id: 2, label: 'Caractéristiques', icon: Layers },
    { id: 3, label: 'Localisation', icon: MapPin },
    { id: 4, label: 'Galerie & Équipements', icon: ImageIcon }
  ];

  // Afficher un message si l'utilisateur n'est pas connecté
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-blue-50 flex items-center justify-center p-4 pt-14">
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-8 max-w-md w-full text-center border border-white/50">
          <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Accès non autorisé</h2>
          <p className="text-gray-600 mb-6">
            Vous devez être connecté pour ajouter une maison.
          </p>
          <button
            onClick={() => window.location.href = '/login'}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all font-semibold shadow-md hover:shadow-lg"
          >
            Se connecter
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-blue-50 py-8 px-4 pt-14">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg overflow-hidden border border-white/50">
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-8 border-b border-blue-100/50">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
                  <Home className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Publier une annonce</h1>
                  <p className="text-gray-600 text-sm mt-1">Remplissez les informations de votre logement</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-gray-500 text-sm">Connecté en tant que</p>
                <p className="text-gray-800 font-medium">{user.email}</p>
              </div>
            </div>

            {/* Stepper */}
            <div className="flex justify-between relative">
              <div className="absolute top-4 left-0 right-0 h-1 bg-gray-200 -z-10" />
              <div 
                className="absolute top-4 left-0 h-1 bg-gradient-to-r from-blue-500 to-indigo-500 -z-10 transition-all duration-500"
                style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
              />
              
              {steps.map((step, idx) => {
                const IconComponent = step.icon;
                const isActive = currentStep === step.id;
                const isCompleted = currentStep > step.id;

                return (
                  <div key={step.id} className="flex flex-col items-center">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center mb-2 transition-all duration-300 ${
                      isActive
                        ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-lg scale-110'
                        : isCompleted
                        ? 'bg-green-500 text-white'
                        : 'bg-white border-2 border-gray-300 text-gray-400 shadow-sm'
                    }`}>
                      {isCompleted ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <IconComponent className="w-4 h-4" />
                      )}
                    </div>
                    <span className={`text-xs font-medium ${isActive ? 'text-blue-600' : 'text-gray-500'}`}>
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {message && (
            <div className={`mx-6 mt-6 p-4 rounded-lg flex items-start gap-3 ${
              message.type === 'success'
                ? 'bg-green-50 text-green-800 border border-green-200'
                : 'bg-red-50 text-red-800 border border-red-200'
            }`}>
              {message.type === 'success' ? (
                <Check className="w-5 h-5 mt-0.5 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
              )}
              <span className="text-sm font-medium">{message.text}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {currentStep === 1 && (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-2">
                    Titre de l'annonce *
                  </label>
                  <input
                    type="text"
                    name="titre"
                    value={formData.titre}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all bg-white/50"
                    placeholder="Ex: Belle maison avec jardin près du campus"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-2">
                    Description détaillée *
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    required
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all bg-white/50 resize-none"
                    placeholder="Décrivez votre logement, ses avantages, l'environnement..."
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-2">
                      <DollarSign className="w-4 h-4 inline mr-2" />
                      Prix mensuel (€) *
                    </label>
                    <input
                      type="number"
                      name="prix"
                      value={formData.prix}
                      onChange={handleInputChange}
                      required
                      min="0"
                      step="0.01"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all bg-white/50"
                      placeholder="850"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-2">
                      Type de bien *
                    </label>
                    <select
                      name="type"
                      value={formData.type}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all bg-white/50 appearance-none cursor-pointer"
                    >
                      <option value="">Sélectionnez un type</option>
                      {TYPES_PROPRIETE.map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-6">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-2">
                      <Maximize className="w-4 h-4 inline mr-2" />
                      Surface (m²) *
                    </label>
                    <input
                      type="number"
                      name="surface"
                      value={formData.surface}
                      onChange={handleInputChange}
                      required
                      min="0"
                      step="0.01"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all bg-white/50"
                      placeholder="45"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-2">
                      Nombre de pièces *
                    </label>
                    <input
                      type="number"
                      name="nombrePieces"
                      value={formData.nombrePieces}
                      onChange={handleInputChange}
                      required
                      min="1"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all bg-white/50"
                      placeholder="3"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-2">
                      <BedDouble className="w-4 h-4 inline mr-2" />
                      Nombre de chambres *
                    </label>
                    <input
                      type="number"
                      name="nombreChambres"
                      value={formData.nombreChambres}
                      onChange={handleInputChange}
                      required
                      min="0"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all bg-white/50"
                      placeholder="2"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-2">
                      <Bath className="w-4 h-4 inline mr-2" />
                      Salles de bain *
                    </label>
                    <input
                      type="number"
                      name="nombreSallesDeBain"
                      value={formData.nombreSallesDeBain}
                      onChange={handleInputChange}
                      required
                      min="0"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all bg-white/50"
                      placeholder="1"
                    />
                  </div>
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-2">
                    <MapPin className="w-4 h-4 inline mr-2" />
                    Adresse complète *
                  </label>
                  <input
                    type="text"
                    name="adresse"
                    value={formData.adresse}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all bg-white/50"
                    placeholder="15 Avenue des Champs-Élysées, 75008 Paris"
                  />
                  <p className="text-xs text-gray-500 mt-2">
                    Format recommandé: Rue, Code Postal Ville, Pays
                  </p>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-2">
                      Latitude (optionnel)
                    </label>
                    <input
                      type="number"
                      value={formData.localisation.latitude}
                      onChange={(e) => handleLocalisationChange('latitude', e.target.value)}
                      step="any"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all bg-white/50"
                      placeholder="48.8566"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-2">
                      Longitude (optionnel)
                    </label>
                    <input
                      type="number"
                      value={formData.localisation.longitude}
                      onChange={(e) => handleLocalisationChange('longitude', e.target.value)}
                      step="any"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all bg-white/50"
                      placeholder="2.3522"
                    />
                  </div>
                </div>
              </div>
            )}

            {currentStep === 4 && (
              <div className="space-y-8">
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <ImageIcon className="w-5 h-5 text-blue-600" />
                    <h3 className="text-lg font-semibold text-gray-800">Photos du logement</h3>
                  </div>
                  
                  <div className="space-y-4">
                    <div 
                      className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors cursor-pointer bg-white/50"
                      onDrop={handleDrop}
                      onDragOver={handleDragOver}
                      onClick={() => document.getElementById('file-input')?.click()}
                    >
                      <ImageIcon className="w-10 h-10 text-gray-400 mx-auto mb-3" />
                      <p className="text-gray-600 mb-2">
                        Glissez-déposez vos photos ici ou cliquez pour sélectionner
                      </p>
                      <p className="text-sm text-gray-500">
                        Formats: JPG, PNG, WEBP • Max 5MB
                      </p>
                      <input
                        id="file-input"
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleFileSelect}
                        className="hidden"
                      />
                    </div>

                    {imagePreviews.length > 0 && (
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                        {imagePreviews.map((preview, index) => (
                          <div key={index} className="relative group">
                            <div className="aspect-square rounded-lg overflow-hidden border border-gray-200">
                              <img 
                                src={preview} 
                                alt={`Preview ${index + 1}`}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() => removeImage(index)}
                              className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    <p className="text-sm text-gray-500">
                      {formData.images.length} photo(s) sélectionnée(s)
                    </p>
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <Layers className="w-5 h-5 text-blue-600" />
                    <h3 className="text-lg font-semibold text-gray-800">Équipements disponibles</h3>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {EQUIPEMENTS_DISPONIBLES.map(equipement => (
                      <label
                        key={equipement}
                        className={`flex items-center gap-2 p-3 border rounded-lg cursor-pointer transition-all ${
                          formData.equipements.includes(equipement)
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300 bg-white/50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={formData.equipements.includes(equipement)}
                          onChange={() => handleEquipementToggle(equipement)}
                          className="w-4 h-4 text-blue-600 rounded border-gray-300 cursor-pointer"
                        />
                        <span className="text-sm text-gray-700">{equipement}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-between gap-4 pt-6 border-t border-gray-200">
              {currentStep > 1 && (
                <button
                  type="button"
                  onClick={() => setCurrentStep(currentStep - 1)}
                  className="px-6 py-2.5 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors font-medium"
                >
                  Retour
                </button>
              )}
              <div className="flex-1" />
              {currentStep < 4 && (
                <button
                  type="button"
                  onClick={() => setCurrentStep(currentStep + 1)}
                  disabled={
                    (currentStep === 1 && !isStep1Valid) ||
                    (currentStep === 2 && !isStep2Valid) ||
                    (currentStep === 3 && !isStep3Valid)
                  }
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 rounded-lg transition-all font-medium shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Continuer
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
              {currentStep === 4 && (
                <button
                  type="submit"
                  disabled={loading}
                  className="px-8 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 rounded-lg transition-all font-medium shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-2"
                >
                  {loading ? (
                    'Publication en cours...'
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      Publier l'annonce
                    </>
                  )}
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
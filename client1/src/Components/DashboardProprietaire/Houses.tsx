// src/Components/MyProperties.tsx
import React, { useState, useEffect } from 'react';
import { 
  Home, 
  MapPin, 
  DollarSign, 
  Maximize, 
  BedDouble, 
  Bath, 
  Edit, 
  Trash2, 
  Eye, 
  CheckCircle, 
  XCircle,
  Filter,
  Search,
  Calendar,
  Plus,
  Layers,
  Users,
  Building,
  Loader2,
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

const MySwal = withReactContent(Swal);

interface Property {
  _id: string;
  titre: string;
  description: string;
  prix: number;
  surface: number;
  nombrePieces: number;
  nombreChambres: number;
  nombreSallesDeBain: number;
  images: string[];
  adresse: {
    rue: string;
    ville: string;
    codePostal: string;
    pays: string;
  };
  type: string;
  equipements: string[];
  statut: 'disponible' | 'loué' | 'indisponible';
  dateCreation: string;
}

// Fonction utilitaire pour vérifier si le token est expiré
const isTokenExpired = (token: string): boolean => {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const expirationTime = payload.exp * 1000; // Convertir en ms
    const currentTime = Date.now();
    console.log('⏰ Vérification expiration token:');
    console.log('   Expiration:', new Date(expirationTime).toLocaleString());
    console.log('   Maintenant:', new Date(currentTime).toLocaleString());
    console.log('   Est expiré?', currentTime >= expirationTime);
    return currentTime >= expirationTime;
  } catch (error) {
    console.error('❌ Erreur vérification token:', error);
    return true;
  }
};

// Intercepteur axios pour gérer les erreurs 401
axios.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      console.log('🔐 Intercepteur: Erreur 401 détectée');
      // Nettoyer le localStorage et rediriger
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    return Promise.reject(error);
  }
);

export default function MyProperties() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    fetchProperties();
  }, [retryCount]);

  const fetchProperties = async () => {
    try {
      setLoading(true);
      setError('');
      
      const token = localStorage.getItem('token');
      console.log('🔍 Token disponible:', !!token);
      
      if (!token) {
        setError('Vous devez être connecté pour voir vos propriétés');
        return;
      }
      
      // Vérifier si le token est expiré
      if (isTokenExpired(token)) {
        console.log('⏰ Token expiré détecté');
        setError('Votre session a expiré. Veuillez vous reconnecter.');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        return;
      }

      // Récupérer l'ID utilisateur du token
      let userId = null;
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        userId = payload.userId;
        console.log('🔍 User ID extrait du token:', userId);
      } catch (e) {
        console.error('❌ Erreur décodage token:', e);
      }

      // Débogage du token
      console.log('🔍 TOKEN JWT PAYLOAD:');
      const tokenParts = token.split('.');
      if (tokenParts.length === 3) {
        try {
          const payload = JSON.parse(atob(tokenParts[1]));
          console.log('   userId:', payload.userId);
          console.log('   email:', payload.email);
          console.log('   role:', payload.role);
          console.log('   exp:', new Date(payload.exp * 1000).toLocaleString());
          console.log('   iat:', new Date(payload.iat * 1000).toLocaleString());
        } catch (e) {
          console.error('❌ Erreur décodage payload:', e);
        }
      }

      // Configurer les headers
      const headers = {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      };

      // URL
      const url = userId 
        ? `http://localhost:3500/home/proprietaire/${userId}`
        : 'http://localhost:3500/home/proprietaire/all';
      
      console.log('🚀 Envoi requête à:', url);

      const response = await axios.get(url, { headers });
      
      console.log('✅ Réponse reçue - Status:', response.status);
      console.log('✅ Données brutes:', response.data);
      console.log('✅ Structure des données:', {
        success: response.data.success,
        homes: response.data.homes,
        data: response.data.data,
        keys: Object.keys(response.data)
      });
      
      // Vérifier la bonne propriété
      if (response.data.success) {
        if (response.data.homes && Array.isArray(response.data.homes)) {
          console.log(`📊 ${response.data.homes.length} propriétés trouvées dans 'homes'`);
          setProperties(response.data.homes);
        } 
        else if (response.data.data && Array.isArray(response.data.data)) {
          console.log(`📊 ${response.data.data.length} propriétés trouvées dans 'data'`);
          setProperties(response.data.data);
        }
        else if (Array.isArray(response.data)) {
          console.log(`📊 ${response.data.length} propriétés (tableau direct)`);
          setProperties(response.data);
        }
        else {
          console.log('⚠️ Structure inattendue, propriétés vides');
          setProperties([]);
        }
      } else {
        console.log('❌ Success: false dans la réponse');
        setProperties([]);
      }
      
    } catch (err: any) {
      console.error('💥 ERREUR COMPLÈTE:', {
        message: err.message,
        status: err.response?.status,
        data: err.response?.data,
        url: err.config?.url
      });
      
      if (err.response?.status === 401) {
        const errorData = err.response?.data || {};
        
        if (errorData.message?.includes('expiré') || err.message.includes('expired')) {
          setError('Session expirée. Redirection vers la connexion...');
          localStorage.clear();
        } else if (errorData.message?.includes('Token invalide') || errorData.message?.includes('Token JWT')) {
          setError('Token invalide. Veuillez vous reconnecter.');
          localStorage.clear();
        } else {
          setError('Accès non autorisé. Code d\'erreur: 401');
        }
      } else if (err.response?.status === 500) {
        setError('Erreur serveur. Veuillez réessayer plus tard.');
      } else if (err.message === 'Network Error') {
        setError('Erreur de connexion au serveur. Vérifiez votre connexion internet.');
      } else {
        setError(err.response?.data?.message || 'Erreur de chargement des propriétés');
      }
    } finally {
      setLoading(false);
    }
  };

  const showDeleteConfirmation = async (property: Property) => {
    const result = await MySwal.fire({
      title: <h2 className="text-xl font-bold text-gray-900">Supprimer cette propriété ?</h2>,
      html: (
        <div className="text-left">
          <p className="text-gray-700 mb-3">Êtes-vous sûr de vouloir supprimer cette propriété ? Cette action est irréversible.</p>
          <div className="bg-gray-50 p-3 rounded-lg mb-4">
            <p className="font-semibold text-gray-900">{property.titre}</p>
            <p className="text-gray-600 text-sm">{property.adresse.rue}, {property.adresse.ville}</p>
            <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
              <span>🏠 {property.type}</span>
              <span>📏 {property.surface} m²</span>
              <span>💰 {property.prix}€/mois</span>
            </div>
          </div>
          <p className="text-red-600 font-medium text-sm">
            ⚠️ Toutes les données (images, informations, etc.) seront définitivement supprimées.
          </p>
        </div>
      ),
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#EF4444',
      cancelButtonColor: '#6B7280',
      confirmButtonText: 'Oui, supprimer',
      cancelButtonText: 'Annuler',
      reverseButtons: true,
      customClass: {
        popup: 'rounded-xl',
        confirmButton: 'px-6 py-2.5 rounded-lg font-medium',
        cancelButton: 'px-6 py-2.5 rounded-lg font-medium'
      }
    });

    if (result.isConfirmed) {
      await handleDeleteProperty(property._id);
    }
  };

  const showStatusChangeConfirmation = async (property: Property, newStatus: string) => {
    const statusText = {
      disponible: 'Disponible',
      loué: 'Loué',
      indisponible: 'Indisponible'
    };

    const statusColor = {
      disponible: '#10B981',
      loué: '#3B82F6',
      indisponible: '#EF4444'
    };

    const result = await MySwal.fire({
      title: <h2 className="text-xl font-bold text-gray-900">Modifier le statut</h2>,
      html: (
        <div className="text-left">
          <p className="text-gray-700 mb-3">
            Modifier le statut de <strong>{property.titre}</strong> de <span style={{ color: statusColor[property.statut] }}>{statusText[property.statut]}</span> à <span style={{ color: statusColor[newStatus as keyof typeof statusColor] }}>{statusText[newStatus as keyof typeof statusText]}</span> ?
          </p>
          <div className="bg-gray-50 p-4 rounded-lg mb-4">
            <div className="flex items-center gap-3 mb-3">
              <div className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(property.statut)}`}>
                {getStatusIcon(property.statut)}
                {statusText[property.statut]}
              </div>
              <span className="text-gray-400">→</span>
              <div className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(newStatus)}`}>
                {getStatusIcon(newStatus)}
                {statusText[newStatus as keyof typeof statusText]}
              </div>
            </div>
            <p className="text-sm text-gray-600">
              {newStatus === 'disponible' && 'La propriété sera visible par les étudiants et disponible pour la location.'}
              {newStatus === 'loué' && 'La propriété sera marquée comme louée et ne sera plus disponible.'}
              {newStatus === 'indisponible' && 'La propriété sera masquée des recherches et ne sera plus disponible.'}
            </p>
          </div>
        </div>
      ),
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#3B82F6',
      cancelButtonColor: '#6B7280',
      confirmButtonText: `Changer en ${statusText[newStatus as keyof typeof statusText]}`,
      cancelButtonText: 'Annuler',
      reverseButtons: true,
      customClass: {
        popup: 'rounded-xl',
        confirmButton: 'px-6 py-2.5 rounded-lg font-medium',
        cancelButton: 'px-6 py-2.5 rounded-lg font-medium'
      }
    });

    if (result.isConfirmed) {
      await handleStatusChange(property._id, newStatus);
    }
  };

  const handleDeleteProperty = async (id: string) => {
    try {
      const token = localStorage.getItem('token');
      
      // Afficher un loader pendant la suppression
      MySwal.fire({
        title: 'Suppression en cours...',
        text: 'Veuillez patienter',
        allowOutsideClick: false,
        didOpen: () => {
          MySwal.showLoading();
        }
      });

      await axios.delete(`http://localhost:3500/home/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      // Fermer le loader et afficher un message de succès
      MySwal.close();
      
      await MySwal.fire({
        title: '✅ Supprimé !',
        text: 'La propriété a été supprimée avec succès.',
        icon: 'success',
        confirmButtonColor: '#10B981',
        confirmButtonText: 'OK',
        customClass: {
          popup: 'rounded-xl'
        }
      });
      
      // Rafraîchir la liste
      await fetchProperties();
      
    } catch (err: any) {
      console.error('Erreur suppression:', err);
      
      // Fermer le loader et afficher l'erreur
      MySwal.close();
      
      await MySwal.fire({
        title: '❌ Erreur',
        text: err.response?.data?.message || 'Erreur lors de la suppression',
        icon: 'error',
        confirmButtonColor: '#EF4444',
        confirmButtonText: 'OK',
        customClass: {
          popup: 'rounded-xl'
        }
      });
    }
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      const token = localStorage.getItem('token');
      
      // Afficher un loader pendant la modification
      MySwal.fire({
        title: 'Modification en cours...',
        text: 'Mise à jour du statut',
        allowOutsideClick: false,
        didOpen: () => {
          MySwal.showLoading();
        }
      });

      await axios.patch(`http://localhost:3500/home/${id}/status`, 
        { statut: newStatus },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      // Fermer le loader et afficher un message de succès
      MySwal.close();
      
      await MySwal.fire({
        title: '✅ Statut mis à jour !',
        text: 'Le statut de la propriété a été modifié avec succès.',
        icon: 'success',
        confirmButtonColor: '#10B981',
        confirmButtonText: 'OK',
        customClass: {
          popup: 'rounded-xl'
        }
      });
      
      // Rafraîchir la liste
      await fetchProperties();
      
    } catch (err: any) {
      console.error('Erreur changement statut:', err);
      
      // Fermer le loader et afficher l'erreur
      MySwal.close();
      
      await MySwal.fire({
        title: '❌ Erreur',
        text: err.response?.data?.message || 'Erreur lors du changement de statut',
        icon: 'error',
        confirmButtonColor: '#EF4444',
        confirmButtonText: 'OK',
        customClass: {
          popup: 'rounded-xl'
        }
      });
    }
  };

  const handleViewDetails = (id: string) => {
    navigate(`/property/${id}`);
  };

  const showEditConfirmation = (property: Property) => {
    MySwal.fire({
      title: <h2 className="text-xl font-bold text-gray-900">Modifier la propriété</h2>,
      html: (
        <div className="text-left">
          <p className="text-gray-700 mb-4">
            Vous allez être redirigé vers la page de modification de :<br />
            <strong className="text-lg">{property.titre}</strong>
          </p>
          <div className="bg-gray-50 p-4 rounded-lg mb-4">
            <p className="font-medium text-gray-900 mb-2">Informations actuelles :</p>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-gray-600">Adresse :</span>
                <p className="font-medium">{property.adresse.rue}, {property.adresse.ville}</p>
              </div>
              <div>
                <span className="text-gray-600">Prix :</span>
                <p className="font-medium">{property.prix}€/mois</p>
              </div>
              <div>
                <span className="text-gray-600">Surface :</span>
                <p className="font-medium">{property.surface} m²</p>
              </div>
              <div>
                <span className="text-gray-600">Type :</span>
                <p className="font-medium">{property.type}</p>
              </div>
            </div>
          </div>
          <p className="text-blue-600 text-sm">
            ⚠️ Vous pourrez modifier toutes les informations, photos et équipements.
          </p>
        </div>
      ),
      icon: 'info',
      showCancelButton: true,
      confirmButtonColor: '#3B82F6',
      cancelButtonColor: '#6B7280',
      confirmButtonText: 'Modifier',
      cancelButtonText: 'Annuler',
      reverseButtons: true,
      customClass: {
        popup: 'rounded-xl',
        confirmButton: 'px-6 py-2.5 rounded-lg font-medium',
        cancelButton: 'px-6 py-2.5 rounded-lg font-medium'
      }
    }).then((result) => {
      if (result.isConfirmed) {
        navigate(`/edit-property/${property._id}`);
      }
    });
  };

  const handleAddProperty = () => {
    MySwal.fire({
      title: <h2 className="text-xl font-bold text-gray-900">Ajouter une nouvelle propriété</h2>,
      html: (
        <div className="text-left">
          <p className="text-gray-700 mb-4">
            Vous allez être redirigé vers le formulaire d'ajout d'une nouvelle propriété.
          </p>
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 mb-4">
            <p className="font-medium text-blue-900 mb-2">📝 Informations requises :</p>
            <ul className="list-disc pl-5 text-blue-700 space-y-1">
              <li>Titre et description</li>
              <li>Adresse complète</li>
              <li>Photos de la propriété</li>
              <li>Prix et surface</li>
              <li>Nombre de pièces et chambres</li>
              <li>Équipements disponibles</li>
            </ul>
          </div>
          <p className="text-green-600 text-sm">
            ✅ Après validation, votre propriété sera visible par les étudiants.
          </p>
        </div>
      ),
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#10B981',
      cancelButtonColor: '#6B7280',
      confirmButtonText: 'Commencer',
      cancelButtonText: 'Plus tard',
      reverseButtons: true,
      customClass: {
        popup: 'rounded-xl',
        confirmButton: 'px-6 py-2.5 rounded-lg font-medium',
        cancelButton: 'px-6 py-2.5 rounded-lg font-medium'
      }
    }).then((result) => {
      if (result.isConfirmed) {
        navigate('/AddHouse');
      }
    });
  };

  const handleRetry = () => {
    setError('');
    setRetryCount(prev => prev + 1);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  const handleTestAuth = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        console.log('❌ Pas de token');
        return;
      }
      
      const response = await axios.get('http://localhost:3500/home/test-auth', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json'
        }
      });
      
      console.log('🧪 Test auth réussi:', response.data);
      
      MySwal.fire({
        title: '✅ Authentification réussie',
        text: 'Votre token est valide et fonctionne correctement.',
        icon: 'success',
        confirmButtonColor: '#10B981',
        confirmButtonText: 'OK',
        customClass: {
          popup: 'rounded-xl'
        }
      });
    } catch (error: any) {
      console.error('🧪 Test auth échoué:', error.response?.data || error.message);
      
      MySwal.fire({
        title: '❌ Authentification échouée',
        text: error.response?.data?.message || 'Impossible de vérifier votre authentification.',
        icon: 'error',
        confirmButtonColor: '#EF4444',
        confirmButtonText: 'OK',
        customClass: {
          popup: 'rounded-xl'
        }
      });
    }
  };

  const filteredProperties = properties.filter(property => {
    const matchesStatus = selectedStatus === 'all' || property.statut === selectedStatus;
    const matchesSearch = property.titre.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         property.adresse.ville.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         property.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'disponible': return 'bg-green-100 text-green-800 border border-green-200';
      case 'loué': return 'bg-blue-100 text-blue-800 border border-blue-200';
      case 'indisponible': return 'bg-red-100 text-red-800 border border-red-200';
      default: return 'bg-gray-100 text-gray-800 border border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'disponible': return <CheckCircle className="w-4 h-4" />;
      case 'loué': return <Users className="w-4 h-4" />;
      case 'indisponible': return <XCircle className="w-4 h-4" />;
      default: return null;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'disponible': return 'Disponible';
      case 'loué': return 'Loué';
      case 'indisponible': return 'Indisponible';
      default: return status;
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
        <Loader2 className="w-16 h-16 text-blue-500 animate-spin" />
        <div className="text-center">
          <p className="text-lg font-medium text-gray-900">Chargement de vos propriétés...</p>
          <p className="text-gray-600 mt-2">Veuillez patienter</p>
        </div>
      </div>
    );
  }

  if (error && (error.includes('Session expirée') || error.includes('Token invalide'))) {
    return (
      <div className="p-6 max-w-2xl mx-auto">
        <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center shadow-sm">
          <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-red-800 mb-2">Problème d'authentification</h2>
          <p className="text-red-600 mb-6">{error}</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={handleLogout}
              className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
            >
              Se reconnecter
            </button>
            <button
              onClick={handleRetry}
              className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
            >
              Réessayer
            </button>
          </div>
        </div>
        
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-700 text-center">
            <strong>Pour déboguer:</strong> Ouvrez la console (F12) et vérifiez les logs
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-xl">
              <Building className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Mes Propriétés</h1>
              <p className="text-gray-600 mt-1">
                Gérez toutes vos annonces ({properties.length} propriété{properties.length > 1 ? 's' : ''})
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={fetchProperties}
            className="flex items-center gap-2 px-4 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-all font-medium"
          >
            <RefreshCw className="w-4 h-4" />
            Actualiser
          </button>
          <button 
            onClick={handleTestAuth}
            className="px-4 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-all font-medium text-sm"
            title="Tester l'authentification"
          >
            Tester Auth
          </button>
          <button 
            onClick={handleAddProperty}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all shadow-md hover:shadow-lg font-medium"
          >
            <Plus className="w-4 h-4" />
            <span>Ajouter une maison</span>
          </button>
        </div>
      </div>

      {/* Filtres et recherche */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher par titre, ville ou description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-11 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-gray-500" />
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 bg-white"
            >
              <option value="all">Tous les statuts</option>
              <option value="disponible">Disponible</option>
              <option value="loué">Loué</option>
              <option value="indisponible">Indisponible</option>
            </select>
          </div>
        </div>
      </div>

      {/* Message d'erreur */}
      {error && !error.includes('Session expirée') && !error.includes('Token invalide') && (
        <div className="mb-6 p-4 bg-yellow-50 text-yellow-700 rounded-xl border border-yellow-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleRetry}
              className="px-3 py-1.5 bg-yellow-100 text-yellow-700 rounded-lg hover:bg-yellow-200 transition-colors text-sm font-medium"
            >
              Réessayer
            </button>
            <button
              onClick={handleLogout}
              className="px-3 py-1.5 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors text-sm font-medium"
            >
              Se reconnecter
            </button>
          </div>
        </div>
      )}

      {/* Contenu principal */}
      {filteredProperties.length === 0 && !error && !loading ? (
        <div className="bg-white rounded-xl p-12 text-center shadow-sm border border-gray-200">
          <Building className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            {searchTerm || selectedStatus !== 'all' 
              ? 'Aucune propriété trouvée'
              : 'Aucune propriété enregistrée'}
          </h3>
          <p className="text-gray-600 mb-6">
            {searchTerm || selectedStatus !== 'all' 
              ? 'Essayez de modifier vos critères de recherche.'
              : 'Commencez par ajouter votre première propriété.'}
          </p>
          <button 
            onClick={handleAddProperty}
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all font-medium"
          >
            <Plus className="w-4 h-4" />
            Ajouter une propriété
          </button>
        </div>
      ) : filteredProperties.length > 0 ? (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredProperties.map((property) => (
              <div key={property._id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all">
                {/* Image */}
                <div className="h-48 bg-gradient-to-br from-blue-50 to-indigo-50 relative">
                  {property.images && property.images.length > 0 ? (
                    <img 
                      src={property.images[0]} 
                      alt={property.titre}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIwIiBoZWlnaHQ9IjMyMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjBmNGY4Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCxzYW5zLXNlcmlmIiBmb250LXNpemU9IjE0IiB0ZXh0LWFuY2hvcj9taWRkbGUiIGZpbGw9IiM5YzljOWMiPkF1Y3VuZSBpbWFnZTwvdGV4dD48L3N2Zz4=';
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
                      <Home className="w-16 h-16 text-gray-400" />
                    </div>
                  )}
                  
                  <div className={`absolute top-4 left-4 px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 ${getStatusColor(property.statut)}`}>
                    {getStatusIcon(property.statut)}
                    {getStatusText(property.statut)}
                  </div>

                  <div className="absolute top-4 right-4 flex gap-2">
                    <button 
                      onClick={() => showStatusChangeConfirmation(property, property.statut === 'disponible' ? 'indisponible' : 'disponible')}
                      className="p-2 bg-white/90 backdrop-blur-sm rounded-lg hover:bg-white transition-colors shadow-sm"
                      title="Changer le statut"
                    >
                      {property.statut === 'disponible' ? 
                        <XCircle className="w-4 h-4 text-gray-600" /> : 
                        <CheckCircle className="w-4 h-4 text-gray-600" />
                      }
                    </button>
                    <button 
                      onClick={() => showDeleteConfirmation(property)}
                      className="p-2 bg-white/90 backdrop-blur-sm rounded-lg hover:bg-red-50 hover:text-red-600 transition-colors shadow-sm"
                      title="Supprimer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Contenu */}
                <div className="p-6">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 mb-1">{property.titre}</h3>
                      <div className="flex items-center gap-2 text-gray-600 text-sm">
                        <MapPin className="w-4 h-4" />
                        <span>{property.adresse.rue}, {property.adresse.ville}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-gray-900">{property.prix.toLocaleString()}€</div>
                      <div className="text-sm text-gray-500">/mois</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 mb-4 text-sm text-gray-600">
                    <div className="flex items-center gap-1.5">
                      <Maximize className="w-4 h-4" />
                      <span>{property.surface} m²</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Layers className="w-4 h-4" />
                      <span>{property.nombrePieces} pièce{property.n
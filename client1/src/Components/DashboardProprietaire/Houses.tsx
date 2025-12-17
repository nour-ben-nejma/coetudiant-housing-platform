// src/Components/MyProperties.tsx
import React, { useState, useEffect } from 'react';
import {
  Home,
  MapPin,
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
  RefreshCw,
  Wifi,
  Car,
  Tv,
  Snowflake,
  Dumbbell,
  Coffee
} from 'lucide-react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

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
    const expirationTime = payload.exp * 1000;
    return Date.now() >= expirationTime;
  } catch (error) {
    return true;
  }
};

// Intercepteur axios
axios.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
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
  const navigate = useNavigate();

  useEffect(() => {
    fetchProperties();
  }, []);

  const fetchProperties = async () => {
    try {
      setLoading(true);
      setError('');

      const token = localStorage.getItem('token');
      if (!token) {
        setError('Vous devez être connecté');
        return;
      }

      if (isTokenExpired(token)) {
        setError('Session expirée');
        localStorage.clear();
        return;
      }

      let userId = null;
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        userId = payload.userId;
      } catch (e) {
        console.error('Erreur décodage token:', e);
      }

      const headers = {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      };

      const url = userId
        ? `http://localhost:3500/home/proprietaire/${userId}`
        : 'http://localhost:3500/home/proprietaire/all';

      const response = await axios.get(url, { headers });

      if (response.data.success) {
        if (response.data.homes && Array.isArray(response.data.homes)) {
          setProperties(response.data.homes);
        } else if (response.data.data && Array.isArray(response.data.data)) {
          setProperties(response.data.data);
        } else {
          setProperties([]);
        }
      } else {
        setProperties([]);
      }

    } catch (err: any) {
      console.error('Erreur:', err);

      if (err.response?.status === 401) {
        setError('Session expirée');
        localStorage.clear();
      } else if (err.response?.status === 500) {
        setError('Erreur serveur');
      } else if (err.message === 'Network Error') {
        setError('Erreur de connexion');
      } else {
        setError(err.response?.data?.message || 'Erreur de chargement');
      }
    } finally {
      setLoading(false);
    }
  };

  // Fonction pour modifier les informations de base
  const showEditBasicInfo = (property: Property) => {
    Swal.fire({
      title: 'Modifier les informations',
      html: `
        <div class="text-left space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Titre *</label>
            <input 
              id="swal-titre" 
              value="${property.titre}" 
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Titre de l'annonce"
              required
            />
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea 
              id="swal-description" 
              rows="3"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Description détaillée..."
            >${property.description}</textarea>
          </div>
          
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Prix (€/mois) *</label>
              <input 
                id="swal-prix" 
                type="number" 
                value="${property.prix}"
                min="0"
                step="10"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Surface (m²) *</label>
              <input 
                id="swal-surface" 
                type="number" 
                value="${property.surface}"
                min="0"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
          </div>
          
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Chambres</label>
              <input 
                id="swal-chambres" 
                type="number" 
                value="${property.nombreChambres}"
                min="0"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Salles de bain</label>
              <input 
                id="swal-salles-bain" 
                type="number" 
                value="${property.nombreSallesDeBain}"
                min="0"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Type</label>
            <select 
              id="swal-type"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Appartement" ${property.type === 'Appartement' ? 'selected' : ''}>Appartement</option>
              <option value="Maison" ${property.type === 'Maison' ? 'selected' : ''}>Maison</option>
              <option value="Studio" ${property.type === 'Studio' ? 'selected' : ''}>Studio</option>
              <option value="T1" ${property.type === 'T1' ? 'selected' : ''}>T1</option>
              <option value="T2" ${property.type === 'T2' ? 'selected' : ''}>T2</option>
              <option value="T3" ${property.type === 'T3' ? 'selected' : ''}>T3</option>
              <option value="T4" ${property.type === 'T4' ? 'selected' : ''}>T4</option>
              <option value="Chambre" ${property.type === 'Chambre' ? 'selected' : ''}>Chambre</option>
            </select>
          </div>
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: 'Enregistrer',
      cancelButtonText: 'Annuler',
      confirmButtonColor: '#3B82F6',
      cancelButtonColor: '#6B7280',
      reverseButtons: true,
      customClass: {
        popup: 'rounded-xl',
        confirmButton: 'px-6 py-2.5 rounded-lg font-medium',
        cancelButton: 'px-6 py-2.5 rounded-lg font-medium',
        htmlContainer: 'text-left'
      },
      preConfirm: () => {
        const titre = (document.getElementById('swal-titre') as HTMLInputElement).value;
        const description = (document.getElementById('swal-description') as HTMLTextAreaElement).value;
        const prix = parseFloat((document.getElementById('swal-prix') as HTMLInputElement).value);
        const surface = parseFloat((document.getElementById('swal-surface') as HTMLInputElement).value);
        const nombreChambres = parseInt((document.getElementById('swal-chambres') as HTMLInputElement).value) || 0;
        const nombreSallesDeBain = parseInt((document.getElementById('swal-salles-bain') as HTMLInputElement).value) || 0;
        const type = (document.getElementById('swal-type') as HTMLSelectElement).value;

        if (!titre.trim()) {
          Swal.showValidationMessage('Le titre est requis');
          return false;
        }
        if (isNaN(prix) || prix <= 0) {
          Swal.showValidationMessage('Prix invalide');
          return false;
        }
        if (isNaN(surface) || surface <= 0) {
          Swal.showValidationMessage('Surface invalide');
          return false;
        }

        return {
          titre: titre.trim(),
          description: description.trim(),
          prix,
          surface,
          nombreChambres,
          nombreSallesDeBain,
          type
        };
      }
    }).then(async (result) => {
      if (result.isConfirmed && result.value) {
        await updateProperty(property._id, result.value);
      }
    });
  };

  // Fonction pour modifier les équipements
  const showEditEquipements = (property: Property) => {
    const commonEquipements = ['WiFi', 'Climatisation', 'Parking', 'Ascenseur', 'Balcon', 'Terrasse', 'Jardin', 'Piscine', 'Salle de sport', 'Machine à laver', 'Lave-vaisselle', 'Télévision'];
    const currentEquipements = property.equipements || [];

    Swal.fire({
      title: 'Modifier les équipements',
      html: `
        <div class="text-left">
          <p class="text-gray-600 mb-3">Sélectionnez les équipements disponibles :</p>
          <div class="grid grid-cols-2 gap-2 mb-4 max-h-60 overflow-y-auto p-2">
            ${commonEquipements.map(equip => `
              <label class="flex items-center space-x-2 p-2 hover:bg-gray-50 rounded cursor-pointer">
                <input 
                  type="checkbox" 
                  value="${equip}" 
                  ${currentEquipements.includes(equip) ? 'checked' : ''}
                  class="rounded text-blue-600 focus:ring-blue-500"
                />
                <span class="text-sm">${equip}</span>
              </label>
            `).join('')}
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Autres équipements (séparés par des virgules)</label>
            <textarea 
              id="swal-other-equipements" 
              rows="2"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Ex: Cuisine équipée, Cave, Box..."
            >${currentEquipements.filter(e => !commonEquipements.includes(e)).join(', ')}</textarea>
          </div>
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: 'Enregistrer',
      cancelButtonText: 'Annuler',
      confirmButtonColor: '#3B82F6',
      cancelButtonColor: '#6B7280',
      reverseButtons: true,
      customClass: {
        popup: 'rounded-xl',
        confirmButton: 'px-6 py-2.5 rounded-lg font-medium',
        cancelButton: 'px-6 py-2.5 rounded-lg font-medium'
      },
      preConfirm: () => {
        const checkboxes = document.querySelectorAll('input[type="checkbox"]:checked');
        const selectedEquipements = Array.from(checkboxes).map(cb => (cb as HTMLInputElement).value);

        const otherEquipements = (document.getElementById('swal-other-equipements') as HTMLTextAreaElement).value
          .split(',')
          .map(item => item.trim())
          .filter(item => item.length > 0);

        return [...selectedEquipements, ...otherEquipements];
      }
    }).then(async (result) => {
      if (result.isConfirmed && result.value) {
        await updateEquipements(property._id, result.value);
      }
    });
  };

  // Fonction pour modifier le statut
  const showEditStatus = (property: Property) => {
    Swal.fire({
      title: 'Modifier le statut',
      html: `
        <div class="text-left space-y-4">
          <div class="bg-gray-50 p-4 rounded-lg">
            <p class="font-medium text-gray-900">${property.titre}</p>
            <p class="text-sm text-gray-600">${property.adresse.rue}, ${property.adresse.ville}</p>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Nouveau statut</label>
            <div class="space-y-2">
              <label class="flex items-center p-3 border ${property.statut === 'disponible' ? 'border-green-300 bg-green-50' : 'border-gray-200 hover:bg-gray-50'} rounded-lg cursor-pointer">
                <input type="radio" name="statut" value="disponible" ${property.statut === 'disponible' ? 'checked' : ''} class="mr-3 text-green-600 focus:ring-green-500">
                <div>
                  <span class="font-medium text-green-700">Disponible</span>
                  <p class="text-sm text-green-600">La propriété est visible et peut être louée</p>
                </div>
              </label>
              
              <label class="flex items-center p-3 border ${property.statut === 'loué' ? 'border-blue-300 bg-blue-50' : 'border-gray-200 hover:bg-gray-50'} rounded-lg cursor-pointer">
                <input type="radio" name="statut" value="loué" ${property.statut === 'loué' ? 'checked' : ''} class="mr-3 text-blue-600 focus:ring-blue-500">
                <div>
                  <span class="font-medium text-blue-700">Loué</span>
                  <p class="text-sm text-blue-600">La propriété est actuellement louée</p>
                </div>
              </label>
              
              <label class="flex items-center p-3 border ${property.statut === 'indisponible' ? 'border-red-300 bg-red-50' : 'border-gray-200 hover:bg-gray-50'} rounded-lg cursor-pointer">
                <input type="radio" name="statut" value="indisponible" ${property.statut === 'indisponible' ? 'checked' : ''} class="mr-3 text-red-600 focus:ring-red-500">
                <div>
                  <span class="font-medium text-red-700">Indisponible</span>
                  <p class="text-sm text-red-600">La propriété n'est pas disponible pour le moment</p>
                </div>
              </label>
            </div>
          </div>
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: 'Changer le statut',
      cancelButtonText: 'Annuler',
      confirmButtonColor: '#3B82F6',
      cancelButtonColor: '#6B7280',
      reverseButtons: true,
      customClass: {
        popup: 'rounded-xl',
        confirmButton: 'px-6 py-2.5 rounded-lg font-medium',
        cancelButton: 'px-6 py-2.5 rounded-lg font-medium'
      },
      preConfirm: () => {
        const selected = document.querySelector('input[name="statut"]:checked') as HTMLInputElement;
        if (!selected) {
          Swal.showValidationMessage('Veuillez sélectionner un statut');
          return false;
        }
        return selected.value;
      }
    }).then(async (result) => {
      if (result.isConfirmed && result.value) {
        await updateStatus(property._id, result.value);
      }
    });
  };

  // Fonction pour modifier l'adresse
  const showEditAddress = (property: Property) => {
    Swal.fire({
      title: 'Modifier l\'adresse',
      html: `
        <div class="text-left space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Rue *</label>
            <input 
              id="swal-rue" 
              value="${property.adresse.rue}" 
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="123 Avenue des Champs-Élysées"
              required
            />
          </div>
          
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Code postal *</label>
              <input 
                id="swal-codePostal" 
                value="${property.adresse.codePostal}" 
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="75008"
                required
              />
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Ville *</label>
              <input 
                id="swal-ville" 
                value="${property.adresse.ville}" 
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Paris"
                required
              />
            </div>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Pays</label>
            <input 
              id="swal-pays" 
              value="${property.adresse.pays || 'France'}" 
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="France"
            />
          </div>
          
          <p class="text-sm text-gray-500">
            L'adresse complète sera affichée comme : <br>
            <span id="address-preview" class="font-medium">${property.adresse.rue}, ${property.adresse.codePostal} ${property.adresse.ville}, ${property.adresse.pays || 'France'}</span>
          </p>
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: 'Enregistrer',
      cancelButtonText: 'Annuler',
      confirmButtonColor: '#3B82F6',
      cancelButtonColor: '#6B7280',
      reverseButtons: true,
      customClass: {
        popup: 'rounded-xl',
        confirmButton: 'px-6 py-2.5 rounded-lg font-medium',
        cancelButton: 'px-6 py-2.5 rounded-lg font-medium'
      },
      didOpen: () => {
        const updatePreview = () => {
          const rue = (document.getElementById('swal-rue') as HTMLInputElement).value;
          const codePostal = (document.getElementById('swal-codePostal') as HTMLInputElement).value;
          const ville = (document.getElementById('swal-ville') as HTMLInputElement).value;
          const pays = (document.getElementById('swal-pays') as HTMLInputElement).value;
          document.getElementById('address-preview')!.textContent = `${rue}, ${codePostal} ${ville}, ${pays}`;
        };

        ['swal-rue', 'swal-codePostal', 'swal-ville', 'swal-pays'].forEach(id => {
          document.getElementById(id)?.addEventListener('input', updatePreview);
        });
      },
      preConfirm: () => {
        const rue = (document.getElementById('swal-rue') as HTMLInputElement).value;
        const codePostal = (document.getElementById('swal-codePostal') as HTMLInputElement).value;
        const ville = (document.getElementById('swal-ville') as HTMLInputElement).value;
        const pays = (document.getElementById('swal-pays') as HTMLInputElement).value;

        if (!rue.trim()) {
          Swal.showValidationMessage('La rue est requise');
          return false;
        }
        if (!codePostal.trim()) {
          Swal.showValidationMessage('Le code postal est requis');
          return false;
        }
        if (!ville.trim()) {
          Swal.showValidationMessage('La ville est requise');
          return false;
        }

        return {
          adresse: {
            rue: rue.trim(),
            codePostal: codePostal.trim(),
            ville: ville.trim(),
            pays: pays.trim() || 'France'
          }
        };
      }
    }).then(async (result) => {
      if (result.isConfirmed && result.value) {
        await updateProperty(property._id, result.value);
      }
    });
  };

  // Menu principal de modification
  const showEditMenu = (property: Property) => {
    Swal.fire({
      title: 'Modifier la propriété',
      html: `
        <div class="text-left">
          <div class="bg-gray-50 p-4 rounded-lg mb-4">
            <p class="font-medium text-gray-900">${property.titre}</p>
            <p class="text-sm text-gray-600">${property.adresse.rue}, ${property.adresse.ville}</p>
            <div class="flex items-center gap-2 mt-2">
              <span class="px-2 py-1 text-xs rounded-full ${getStatusColor(property.statut)}">
                ${getStatusText(property.statut)}
              </span>
              <span class="text-sm text-gray-500">• ${property.prix}€/mois • ${property.surface}m²</span>
            </div>
          </div>
          
          <p class="text-gray-700 mb-3">Que souhaitez-vous modifier ?</p>
          <div class="space-y-2">
            <button 
              id="edit-basic" 
              class="w-full text-left px-4 py-3 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg transition-colors font-medium flex items-center"
            >
              <Edit className="w-4 h-4 mr-2" />
              Informations de base
            </button>
            
            <button 
              id="edit-address" 
              class="w-full text-left px-4 py-3 bg-green-50 hover:bg-green-100 text-green-700 rounded-lg transition-colors font-medium flex items-center"
            >
              <MapPin className="w-4 h-4 mr-2" />
              Adresse
            </button>
            
            <button 
              id="edit-equipements" 
              class="w-full text-left px-4 py-3 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-lg transition-colors font-medium flex items-center"
            >
              <Wifi className="w-4 h-4 mr-2" />
              Équipements
            </button>
            
            <button 
              id="edit-status" 
              class="w-full text-left px-4 py-3 bg-yellow-50 hover:bg-yellow-100 text-yellow-700 rounded-lg transition-colors font-medium flex items-center"
            >
              ${getStatusIcon(property.statut)}
              <span class="ml-2">Statut</span>
            </button>
          </div>
        </div>
      `,
      showConfirmButton: false,
      showCloseButton: true,
      customClass: {
        popup: 'rounded-xl'
      },
      didOpen: () => {
        document.getElementById('edit-basic')?.addEventListener('click', () => {
          Swal.close();
          showEditBasicInfo(property);
        });

        document.getElementById('edit-address')?.addEventListener('click', () => {
          Swal.close();
          showEditAddress(property);
        });

        document.getElementById('edit-equipements')?.addEventListener('click', () => {
          Swal.close();
          showEditEquipements(property);
        });

        document.getElementById('edit-status')?.addEventListener('click', () => {
          Swal.close();
          showEditStatus(property);
        });
      }
    });
  };

  // Fonctions d'update
  const updateProperty = async (id: string, data: any) => {
    try {
      const token = localStorage.getItem('token');

      Swal.fire({
        title: 'Mise à jour en cours...',
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        }
      });

      await axios.patch(`http://localhost:3500/home/${id}`, data, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      Swal.close();

      Swal.fire({
        title: '✅ Modifications enregistrées',
        text: 'Les modifications ont été sauvegardées avec succès.',
        icon: 'success',
        confirmButtonColor: '#10B981',
        confirmButtonText: 'OK',
        customClass: {
          popup: 'rounded-xl'
        }
      });

      fetchProperties();

    } catch (err: any) {
      console.error('Erreur mise à jour:', err);

      Swal.close();

      Swal.fire({
        title: '❌ Erreur',
        text: err.response?.data?.message || 'Erreur lors de la mise à jour',
        icon: 'error',
        confirmButtonColor: '#EF4444',
        confirmButtonText: 'OK',
        customClass: {
          popup: 'rounded-xl'
        }
      });
    }
  };

  const updateEquipements = async (id: string, equipements: string[]) => {
    try {
      const token = localStorage.getItem('token');

      Swal.fire({
        title: 'Mise à jour en cours...',
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        }
      });

      await axios.patch(`http://localhost:3500/home/${id}/equipements`,
        { equipements },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      Swal.close();

      Swal.fire({
        title: '✅ Équipements mis à jour',
        text: 'Les équipements ont été modifiés avec succès.',
        icon: 'success',
        confirmButtonColor: '#10B981',
        confirmButtonText: 'OK',
        customClass: {
          popup: 'rounded-xl'
        }
      });

      fetchProperties();

    } catch (err: any) {
      console.error('Erreur mise à jour équipements:', err);

      Swal.close();

      Swal.fire({
        title: '❌ Erreur',
        text: err.response?.data?.message || 'Erreur lors de la mise à jour',
        icon: 'error',
        confirmButtonColor: '#EF4444',
        confirmButtonText: 'OK',
        customClass: {
          popup: 'rounded-xl'
        }
      });
    }
  };

  const updateStatus = async (id: string, statut: string) => {
    try {
      const token = localStorage.getItem('token');

      Swal.fire({
        title: 'Mise à jour en cours...',
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        }
      });

      await axios.patch(`http://localhost:3500/home/${id}/status`,
        { statut },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      Swal.close();

      Swal.fire({
        title: '✅ Statut mis à jour',
        text: 'Le statut a été modifié avec succès.',
        icon: 'success',
        confirmButtonColor: '#10B981',
        confirmButtonText: 'OK',
        customClass: {
          popup: 'rounded-xl'
        }
      });

      fetchProperties();

    } catch (err: any) {
      console.error('Erreur mise à jour statut:', err);

      Swal.close();

      Swal.fire({
        title: '❌ Erreur',
        text: err.response?.data?.message || 'Erreur lors de la mise à jour',
        icon: 'error',
        confirmButtonColor: '#EF4444',
        confirmButtonText: 'OK',
        customClass: {
          popup: 'rounded-xl'
        }
      });
    }
  };

  // Confirmation de suppression
  const showDeleteConfirmation = async (property: Property) => {
    const result = await Swal.fire({
      title: 'Supprimer cette propriété ?',
      html: `
        <div class="text-left">
          <p class="text-gray-700 mb-3">Cette action est irréversible.</p>
          <div class="bg-gray-50 p-3 rounded-lg mb-4">
            <p class="font-semibold text-gray-900">${property.titre}</p>
            <p class="text-gray-600 text-sm">${property.adresse.rue}, ${property.adresse.ville}</p>
          </div>
          <p class="text-red-600 font-medium text-sm">
            ⚠️ Toutes les données seront définitivement supprimées.
          </p>
        </div>
      `,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#EF4444',
      cancelButtonColor: '#6B7280',
      confirmButtonText: 'Supprimer',
      cancelButtonText: 'Annuler',
      reverseButtons: true,
      customClass: {
        popup: 'rounded-xl'
      }
    });

    if (result.isConfirmed) {
      await handleDeleteProperty(property._id);
    }
  };

  const handleDeleteProperty = async (id: string) => {
    try {
      const token = localStorage.getItem('token');

      Swal.fire({
        title: 'Suppression en cours...',
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        }
      });

      await axios.delete(`http://localhost:3500/home/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      Swal.close();

      Swal.fire({
        title: '✅ Supprimé !',
        text: 'La propriété a été supprimée.',
        icon: 'success',
        confirmButtonColor: '#10B981',
        confirmButtonText: 'OK',
        customClass: {
          popup: 'rounded-xl'
        }
      });

      fetchProperties();

    } catch (err: any) {
      console.error('Erreur suppression:', err);

      Swal.close();

      Swal.fire({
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

  const handleViewDetails = (id: string) => {
    navigate(`/property/${id}`);
  };

  const handleAddProperty = () => {
    navigate('/add-house');
  };

  const filteredProperties = properties.filter(property => {
    const matchesStatus = selectedStatus === 'all' || property.statut === selectedStatus;
    const matchesSearch = property.titre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      property.adresse.ville.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'disponible': return 'bg-green-100 text-green-800';
      case 'loué': return 'bg-blue-100 text-blue-800';
      case 'indisponible': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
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

  // ... inside MyProperties component ...

  // Calculate stats
  const totalProperties = properties.length;
  const availableProperties = properties.filter(p => p.statut === 'disponible').length;
  const rentedProperties = properties.filter(p => p.statut === 'loué').length;
  const unavailableProperties = properties.filter(p => p.statut === 'indisponible').length;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
        <Loader2 className="w-16 h-16 text-blue-500 animate-spin" />
        <div className="text-center">
          <p className="text-lg font-medium text-gray-900">Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8 animate-fade-in">

      {/* 1. HEADER & ACTIONS */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mes Propriétés</h1>
          <p className="text-gray-500 mt-1">Gérez vos biens et suivez leur statut.</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={fetchProperties}
            className="p-2.5 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            title="Actualiser"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
          <button
            onClick={handleAddProperty}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all font-medium shadow-sm hover:shadow-md"
          >
            <Plus className="w-5 h-5" />
            Ajouter un bien
          </button>
        </div>
      </div>

      {/* 2. STATS OVERVIEW */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500">Total</p>
            <p className="text-2xl font-bold text-gray-800">{totalProperties}</p>
          </div>
          <div className="p-2 bg-gray-50 rounded-lg"><Building className="w-6 h-6 text-gray-400" /></div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-green-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-green-600">Disponibles</p>
            <p className="text-2xl font-bold text-green-700">{availableProperties}</p>
          </div>
          <div className="p-2 bg-green-50 rounded-lg"><CheckCircle className="w-6 h-6 text-green-500" /></div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-blue-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-blue-600">Loués</p>
            <p className="text-2xl font-bold text-blue-700">{rentedProperties}</p>
          </div>
          <div className="p-2 bg-blue-50 rounded-lg"><Users className="w-6 h-6 text-blue-500" /></div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-red-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-red-600">Indisponibles</p>
            <p className="text-2xl font-bold text-red-700">{unavailableProperties}</p>
          </div>
          <div className="p-2 bg-red-50 rounded-lg"><XCircle className="w-6 h-6 text-red-500" /></div>
        </div>
      </div>

      {/* 3. FILTERS & SEARCH */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Rechercher par titre, ville..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-gray-400" />
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 bg-white min-w-[150px]"
          >
            <option value="all">Tous status</option>
            <option value="disponible">Disponible</option>
            <option value="loué">Loué</option>
            <option value="indisponible">Indisponible</option>
          </select>
        </div>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="p-4 bg-red-50 text-red-700 rounded-lg border border-red-200 flex items-center gap-2">
          <AlertCircle className="w-5 h-5" /> {error}
        </div>
      )}

      {/* 4. LISTING */}
      {filteredProperties.length === 0 && !loading && !error ? (
        <div className="text-center py-12 bg-white rounded-xl border border-dashed border-gray-300">
          <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
            <Home className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900">Aucune propriété trouvée</h3>
          <p className="text-gray-500 mt-1">Essayez de modifier vos filtres ou ajoutez une nouvelle propriété.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProperties.map((property) => (
            <div key={property._id} className="group bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md hover:border-blue-200 transition-all flex flex-col">

              {/* Image & Status Badge */}
              <div className="relative h-48 bg-gray-100">
                <img
                  src={property.images?.[0] || 'https://via.placeholder.com/400x300?text=No+Image'}
                  alt={property.titre}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute top-3 left-3">
                  <span className={`px-2.5 py-1 text-xs font-semibold rounded-full flex items-center gap-1 shadow-sm ${property.statut === 'disponible' ? 'bg-green-100 text-green-700 border border-green-200' :
                    property.statut === 'loué' ? 'bg-blue-100 text-blue-700 border border-blue-200' :
                      'bg-red-100 text-red-700 border border-red-200'
                    }`}>
                    {property.statut === 'disponible' ? <CheckCircle size={12} /> : property.statut === 'loué' ? <Users size={12} /> : <XCircle size={12} />}
                    {property.statut.charAt(0).toUpperCase() + property.statut.slice(1)}
                  </span>
                </div>
                <div className="absolute top-3 right-3 flex gap-2">
                  <button onClick={() => showEditMenu(property)} className="p-2 bg-white rounded-md text-gray-600 hover:text-blue-600 hover:bg-blue-50 shadow-sm transition-colors"><Edit size={16} /></button>
                  <button onClick={() => showDeleteConfirmation(property)} className="p-2 bg-white rounded-md text-gray-600 hover:text-red-600 hover:bg-red-50 shadow-sm transition-colors"><Trash2 size={16} /></button>
                </div>
              </div>

              {/* Content */}
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-bold text-gray-900 line-clamp-1">{property.titre}</h3>
                  <p className="font-bold text-blue-600 whitespace-nowrap">{property.prix} <span className="text-xs font-normal text-gray-500">TND</span></p>
                </div>

                <div className="flex items-center text-gray-500 text-sm mb-4">
                  <MapPin size={14} className="mr-1" />
                  <span className="line-clamp-1">{property.adresse.ville}, {property.adresse.rue}</span>
                </div>

                {/* Features Grid */}
                <div className="grid grid-cols-3 gap-2 py-3 border-t border-gray-100 border-b mb-4">
                  <div className="flex flex-col items-center justify-center p-1">
                    <Maximize size={16} className="text-gray-400 mb-1" />
                    <span className="text-xs font-medium text-gray-700">{property.surface} m²</span>
                  </div>
                  <div className="flex flex-col items-center justify-center p-1 border-l border-gray-100">
                    <BedDouble size={16} className="text-gray-400 mb-1" />
                    <span className="text-xs font-medium text-gray-700">{property.nombreChambres} Ch.</span>
                  </div>
                  <div className="flex flex-col items-center justify-center p-1 border-l border-gray-100">
                    <Bath size={16} className="text-gray-400 mb-1" />
                    <span className="text-xs font-medium text-gray-700">{property.nombreSallesDeBain} SdB.</span>
                  </div>
                </div>

                <div className="mt-auto">
                  <button
                    onClick={() => handleViewDetails(property._id)}
                    className="w-full py-2 bg-gray-50 text-gray-700 font-medium rounded-lg hover:bg-gray-100 transition-colors flex items-center justify-center gap-2 group-hover:bg-blue-600 group-hover:text-white"
                  >
                    <Eye size={16} /> Voir détails
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <style>{`
          @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
          .animate-fade-in { animation: fadeIn 0.4s ease-out; }
      `}</style>
    </div>
  );
}
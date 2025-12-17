import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Home, Search, Image as ImageIcon, Check, AlertCircle, X, ChevronRight, ChevronLeft } from 'lucide-react';

// --- Fix Leaflet Icons ---
const iconUrl = 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png';
const iconRetinaUrl = 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png';
const shadowUrl = 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
  iconUrl,
  iconRetinaUrl,
  shadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

// --- Interfaces ---
interface FormData {
  titre: string; description: string; prix: string; surface: string;
  nombrePieces: string; nombreChambres: string; nombreSallesDeBain: string;
  adresse: string; type: string; images: File[];
  localisation: { latitude: string; longitude: string; };
  equipements: string[];
}

interface User { id: string; email: string; role: string; }

const TYPES_PROPRIETE = ['Maison', 'Appartement', 'Studio', 'Villa', 'Duplex', 'Loft'];
const EQUIPEMENTS_DISPONIBLES = [
  'WiFi', 'Parking', 'Jardin', 'Piscine', 'Balcon', 'Terrasse',
  'Climatisation', 'Chauffage', 'Cuisine équipée', 'Lave-vaisselle',
  'Lave-linge', 'Sèche-linge', 'Ascenseur', 'Cave', 'Garage'
];

// --- Map Component ---
function LocationMarker({ position, setPosition, onLocationSelect }: {
  position: [number, number] | null,
  setPosition: (pos: [number, number]) => void,
  onLocationSelect: (lat: number, lng: number) => void
}) {
  const map = useMapEvents({
    click(e) {
      const { lat, lng } = e.latlng;
      setPosition([lat, lng]);
      onLocationSelect(lat, lng);
    },
  });
  useEffect(() => { if (position) map.flyTo(position, map.getZoom()); }, [position, map]);
  return position ? <Marker position={position} /> : null;
}

export default function AjouterMaison() {
  const [formData, setFormData] = useState<FormData>({
    titre: '', description: '', prix: '', surface: '',
    nombrePieces: '', nombreChambres: '', nombreSallesDeBain: '',
    adresse: '', type: '', images: [],
    localisation: { latitude: '', longitude: '' },
    equipements: []
  });

  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [mapCenter, setMapCenter] = useState<[number, number]>([36.8065, 10.1815]);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) setUser(JSON.parse(userData));
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleFileSelect = (files: File[]) => {
    const validFiles = files.filter(file => file.type.startsWith('image/'));
    setFormData(prev => ({ ...prev, images: [...prev.images, ...validFiles] }));
    validFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => setImagePreviews(prev => [...prev, e.target?.result as string]);
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({ ...prev, images: prev.images.filter((_, i) => i !== index) }));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleEquipementToggle = (item: string) => {
    setFormData(prev => ({
      ...prev,
      equipements: prev.equipements.includes(item)
        ? prev.equipements.filter(e => e !== item)
        : [...prev.equipements, item]
    }));
  };

  const handleLocationSelect = async (lat: number, lng: number) => {
    setFormData(prev => ({ ...prev, localisation: { latitude: lat.toString(), longitude: lng.toString() } }));
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
      const data = await response.json();
      if (data && data.address) {
        const addr = data.address;
        const formatted = `${addr.road || ''}, ${addr.postcode || ''} ${addr.city || addr.town || addr.village || ''}, ${addr.country || ''}`;
        setFormData(prev => ({ ...prev, adresse: formatted.replace(/^, /, '') }));
      }
    } catch (error) { console.error(error); }
  };

  const searchAddress = async () => {
    if (!formData.adresse) return;
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(formData.adresse)}`);
      const data = await response.json();
      if (data && data.length > 0) {
        const { lat, lon } = data[0];
        setMapCenter([parseFloat(lat), parseFloat(lon)]);
        setFormData(prev => ({ ...prev, localisation: { latitude: lat, longitude: lon } }));
      } else {
        setMessage({ type: 'error', text: 'Adresse introuvable' });
      }
    } catch (err) { setMessage({ type: 'error', text: 'Erreur de recherche' }); }
  };

  // Handle Enter key in address input -> Trigger Search ONLY
  const handleAddressKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      searchAddress(); // Explicitly call search only
    }
  };

  const handleSubmit = async () => {
    if (currentStep < 4) return; // Extra safety

    setLoading(true);
    setMessage(null);

    try {
      if (!user) throw new Error('Non connecté');

      const data = new FormData();
      const parts = formData.adresse.split(',');
      const parsedAddress = {
        rue: parts[0]?.trim() || formData.adresse,
        ville: parts[1]?.trim() || '',
        codePostal: parts[2]?.trim() || '',
        pays: 'Tunisie'
      };

      Object.entries(formData).forEach(([key, value]) => {
        if (key === 'adresse') data.append(key, JSON.stringify(parsedAddress));
        else if (key === 'equipements') data.append(key, JSON.stringify(value));
        else if (key === 'localisation') {
          if (formData.localisation.latitude)
            data.append('localisation', JSON.stringify({ coordinates: [parseFloat(formData.localisation.longitude), parseFloat(formData.localisation.latitude)] }));
        }
        else if (key === 'images') (value as File[]).forEach(file => data.append('images', file));
        else data.append(key, value as string);
      });
      data.append('proprietaireId', user.id);

      const res = await fetch('http://localhost:3500/home/registration', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` },
        body: data
      });

      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || 'Erreur inconnue');

      setMessage({ type: 'success', text: 'Annonce publiée !' });
      setTimeout(() => window.location.href = '/dashboard-prop/my-properties', 1500);

    } catch (err: any) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  // Validation simple des étapes
  const isStep1Valid = formData.titre && formData.type && formData.prix && formData.description;
  const isStep2Valid = formData.surface && formData.nombrePieces; // Au moins surface et pièces
  const isStep3Valid = formData.localisation.latitude;

  if (!user) return <div className="p-8 text-center text-red-500">Veuillez vous connecter.</div>;

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-sm overflow-hidden border border-gray-100">

        {/* Header */}
        <div className="bg-blue-600 p-6 text-white flex justify-between items-center">
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Home className="w-6 h-6" /> Ajouter un bien
          </h1>
          <span className="text-sm font-medium opacity-90">Étape {currentStep} sur 4</span>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 h-1">
          <div className="bg-blue-500 h-1 transition-all duration-300" style={{ width: `${(currentStep / 4) * 100}%` }}></div>
        </div>

        {message && (
          <div className={`m-6 p-4 rounded flex gap-3 ${message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
            {message.type === 'success' ? <Check className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            {message.text}
          </div>
        )}

        {/* --- IMPORTANT: DIV INSTEAD OF FORM TO PREVENT IMPLICIT SUBMIT --- */}
        <div className="p-8">

          {/* --- STEP 1: INFORMATIONS --- */}
          {currentStep === 1 && (
            <div className="space-y-6 animate-fade-in">
              <h2 className="text-lg font-semibold text-gray-800 border-b pb-2">Informations Générales</h2>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Titre de l'annonce</label>
                  <input name="titre" value={formData.titre} onChange={handleInputChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Ex: Appartement S+2..." autoFocus />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Type de bien</label>
                  <select name="type" value={formData.type} onChange={handleInputChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                    <option value="">Choisir...</option>
                    {TYPES_PROPRIETE.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Prix (TND/mois)</label>
                  <input type="number" name="prix" value={formData.prix} onChange={handleInputChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="0" />
                </div>

                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea name="description" value={formData.description} onChange={handleInputChange} rows={6} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
              </div>
            </div>
          )}

          {/* --- STEP 2: DÉTAILS --- */}
          {currentStep === 2 && (
            <div className="space-y-6 animate-fade-in">
              <h2 className="text-lg font-semibold text-gray-800 border-b pb-2">Détails du bien</h2>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Surface (m²)</label>
                  <input type="number" name="surface" value={formData.surface} onChange={handleInputChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Pièces</label>
                  <input type="number" name="nombrePieces" value={formData.nombrePieces} onChange={handleInputChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Chambres</label>
                  <input type="number" name="nombreChambres" value={formData.nombreChambres} onChange={handleInputChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">SdB</label>
                  <input type="number" name="nombreSallesDeBain" value={formData.nombreSallesDeBain} onChange={handleInputChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
              </div>
            </div>
          )}

          {/* --- STEP 3: LOCALISATION --- */}
          {currentStep === 3 && (
            <div className="space-y-6 animate-fade-in">
              <h2 className="text-lg font-semibold text-gray-800 border-b pb-2">Localisation</h2>
              <div className="space-y-4">
                <div className="flex gap-2">
                  <input
                    name="adresse"
                    value={formData.adresse}
                    onChange={handleInputChange}
                    onKeyDown={handleAddressKeyDown}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="Rechercher une adresse..."
                  />
                  <button type="button" onClick={searchAddress} className="bg-blue-600 text-white px-4 rounded-lg hover:bg-blue-700">
                    <Search className="w-5 h-5" />
                  </button>
                </div>

                <div className="h-[400px] w-full border rounded-lg overflow-hidden relative z-0 bg-gray-100">
                  <MapContainer center={mapCenter} zoom={13} style={{ height: '100%', width: '100%' }}>
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap" />
                    <LocationMarker
                      position={formData.localisation.latitude ? [parseFloat(formData.localisation.latitude), parseFloat(formData.localisation.longitude)] : null}
                      setPosition={(pos) => setFormData(p => ({ ...p, localisation: { latitude: pos[0].toString(), longitude: pos[1].toString() } }))}
                      onLocationSelect={handleLocationSelect}
                    />
                  </MapContainer>
                  {!formData.localisation.latitude && (
                    <div className="absolute top-2 right-2 bg-white/90 p-2 rounded shadow text-sm text-red-600 z-[1000] border font-medium">
                      Cliquez sur la carte pour placer le repère
                    </div>
                  )}
                </div>
                <div className="text-sm text-gray-500">
                  Coordonnées : {formData.localisation.latitude || '-'}, {formData.localisation.longitude || '-'}
                </div>
              </div>
            </div>
          )}

          {/* --- STEP 4: MÉDIAS --- */}
          {currentStep === 4 && (
            <div className="space-y-6 animate-fade-in">
              <h2 className="text-lg font-semibold text-gray-800 border-b pb-2">Photos & Équipements</h2>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Photos</label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:bg-gray-50 cursor-pointer transition-colors"
                  onClick={() => document.getElementById('file-input')?.click()}>
                  <ImageIcon className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-500">Cliquez pour ajouter des photos</p>
                  <input id="file-input" type="file" multiple accept="image/*" onChange={(e) => handleFileSelect(Array.from(e.target.files || []))} className="hidden" />
                </div>
              </div>

              {imagePreviews.length > 0 && (
                <div className="grid grid-cols-4 md:grid-cols-6 gap-2">
                  {imagePreviews.map((src, i) => (
                    <div key={i} className="relative aspect-square rounded overflow-hidden group border border-gray-200">
                      <img src={src} className="w-full h-full object-cover" alt="" />
                      <button type="button" onClick={() => removeImage(i)} className="absolute top-0 right-0 bg-red-500 text-white p-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">Équipements</label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {EQUIPEMENTS_DISPONIBLES.map(item => (
                    <label key={item} className="flex items-center space-x-2 cursor-pointer p-2 border rounded hover:bg-gray-50 transition-colors">
                      <input
                        type="checkbox"
                        checked={formData.equipements.includes(item)}
                        onChange={() => handleEquipementToggle(item)}
                        className="rounded text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">{item}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* --- Navigation --- */}
          <div className="flex justify-between mt-8 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={() => setCurrentStep(prev => prev - 1)}
              disabled={currentStep === 1}
              className={`px-6 py-2 rounded-lg flex items-center gap-2 font-medium transition-colors ${currentStep === 1 ? 'invisible' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            >
              <ChevronLeft className="w-4 h-4" /> Retour
            </button>

            {currentStep < 4 ? (
              <button
                type="button"
                onClick={() => setCurrentStep(prev => prev + 1)}
                disabled={
                  (currentStep === 1 && !isStep1Valid) ||
                  (currentStep === 2 && !isStep2Valid) ||
                  (currentStep === 3 && !isStep3Valid)
                }
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 font-medium transition-colors"
              >
                Suivant <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading}
                className="px-8 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 font-medium transition-colors shadow-lg flex items-center gap-2"
              >
                {loading ? 'Publication...' : <>Publier <Check className="w-4 h-4" /></>}
              </button>
            )}
          </div>

        </div>
      </div>
      <style>{`
          @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
          .animate-fade-in { animation: fadeIn 0.3s ease-out; }
      `}</style>
    </div>
  );
}
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Home, Search, Image as ImageIcon, Check, AlertCircle, X, ChevronRight, ChevronLeft, Sparkles, Trash2 } from 'lucide-react';
import { useTheme } from '../../Contexts/ThemeContext.tsx';
import axios from 'axios';
import Swal from 'sweetalert2';

// --- Fix Leaflet Icons ---
const iconUrl = 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png';
const iconRetinaUrl = 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png';
const shadowUrl = 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({ iconUrl, iconRetinaUrl, shadowUrl, iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41] });
L.Marker.prototype.options.icon = DefaultIcon;

interface FormData {
    titre: string; description: string; prix: string;
    adresse: string; type: string;
    newImages: File[];
    existingImages: string[];
    localisation: { latitude: string; longitude: string; };
    equipements: string[];
}
interface User { id: string; email: string; role: string; }

const EQUIPEMENTS_DISPONIBLES = [
    'WiFi', 'Parking', 'Jardin', 'Piscine', 'Balcon', 'Terrasse',
    'Climatisation', 'Chauffage', 'Cuisine équipée', 'Lave-vaisselle',
    'Lave-linge', 'Sèche-linge', 'Ascenseur', 'Cave', 'Garage'
];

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

export default function EditHouse() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { t } = useTheme();

    const [formData, setFormData] = useState<FormData>({
        titre: '', description: '', prix: '',
        adresse: '', type: '',
        newImages: [],
        existingImages: [],
        localisation: { latitude: '', longitude: '' },
        equipements: []
    });

    const [newImagePreviews, setNewImagePreviews] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
    const [user, setUser] = useState<User | null>(null);
    const [currentStep, setCurrentStep] = useState(1);
    const [mapCenter, setMapCenter] = useState<[number, number]>([36.8065, 10.1815]);
    const [nombreSPlus, setNombreSPlus] = useState<number>(1);

    useEffect(() => {
        const userData = localStorage.getItem('user');
        if (userData) setUser(JSON.parse(userData));
        fetchHomeData();
    }, [id]);

    const fetchHomeData = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            const res = await axios.get(`http://localhost:3500/home/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const home = res.data.home || res.data;

            const parts = [];
            if (home.adresse?.rue) parts.push(home.adresse.rue);
            if (home.adresse?.ville) parts.push(home.adresse.ville);

            setFormData({
                titre: home.titre || '',
                description: home.description || '',
                prix: home.prix?.toString() || '',
                adresse: parts.join(', '),
                type: home.type || 'S+1',
                newImages: [],
                existingImages: home.images || [],
                localisation: {
                    latitude: home.localisation?.coordinates?.[1]?.toString() || '',
                    longitude: home.localisation?.coordinates?.[0]?.toString() || ''
                },
                equipements: home.equipements || []
            });

            if (home.type?.startsWith('S+')) {
                setNombreSPlus(parseInt(home.type.replace('S+', ''), 10) || 1);
            }

            if (home.localisation?.coordinates) {
                setMapCenter([home.localisation.coordinates[1], home.localisation.coordinates[0]]);
            }

        } catch (err) {
            console.error(err);
            Swal.fire('Erreur', 'Impossible de charger les données du logement', 'error');
            navigate('/my-properties');
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleFileSelect = (files: File[]) => {
        const validFiles = files.filter(file => file.type.startsWith('image/'));
        setFormData(prev => ({ ...prev, newImages: [...prev.newImages, ...validFiles] }));
        validFiles.forEach(file => {
            const reader = new FileReader();
            reader.onload = (e) => setNewImagePreviews(prev => [...prev, e.target?.result as string]);
            reader.readAsDataURL(file);
        });
    };

    const removeNewImage = (index: number) => {
        setFormData(prev => ({ ...prev, newImages: prev.newImages.filter((_, i) => i !== index) }));
        setNewImagePreviews(prev => prev.filter((_, i) => i !== index));
    };

    const removeExistingImage = (index: number) => {
        setFormData(prev => ({ ...prev, existingImages: prev.existingImages.filter((_, i) => i !== index) }));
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

    const handleAddressKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') { e.preventDefault(); searchAddress(); }
    };

    const handleSubmit = async () => {
        if (currentStep < 3) return;
        setSubmitting(true);
        setMessage(null);
        try {
            const data = new FormData();
            const parts = formData.adresse.split(',');
            const parsedAddress = {
                rue: parts[0]?.trim() || formData.adresse,
                ville: parts[1]?.trim() || '',
                codePostal: parts[2]?.trim() || '',
                pays: 'Tunisie'
            };
            const finalType = `S+${nombreSPlus}`;

            data.append('titre', formData.titre);
            data.append('description', formData.description);
            data.append('prix', formData.prix);
            data.append('type', finalType);
            data.append('adresse', JSON.stringify(parsedAddress));
            data.append('equipements', JSON.stringify(formData.equipements));

            if (formData.localisation.latitude) {
                data.append('localisation', JSON.stringify({
                    coordinates: [parseFloat(formData.localisation.longitude), parseFloat(formData.localisation.latitude)]
                }));
            }

            // Send remaining existing images
            data.append('existingImages', JSON.stringify(formData.existingImages));

            // Append new files
            formData.newImages.forEach(file => data.append('images', file));

            const res = await axios.patch(`http://localhost:3500/home/${id}`, data, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`,
                    'Content-Type': 'multipart/form-data'
                }
            });

            if (!res.data.success) throw new Error(res.data.message || 'Erreur inconnue');

            Swal.fire({
                icon: 'success',
                title: 'Bien mis à jour !',
                timer: 2000,
                showConfirmButton: false
            });

            setTimeout(() => navigate('/my-properties'), 1500);
        } catch (err: any) {
            setMessage({ type: 'error', text: err.response?.data?.message || err.message });
        } finally {
            setSubmitting(false);
        }
    };

    const isStep1Valid = formData.titre && formData.prix && formData.description;
    const isStep2Valid = formData.localisation.latitude;

    if (loading) return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <div className="w-12 h-12 border-4 border-airbnb-green border-t-transparent rounded-full animate-spin" />
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50 sm:py-8 sm:px-4">
            <div className="w-full max-w-2xl sm:mx-auto bg-white sm:rounded-3xl overflow-hidden shadow-xl">

                {/* ===== HEADER ===== */}
                <div className="bg-airbnb-green px-5 py-4 sm:px-8 sm:py-6 text-white relative overflow-hidden">
                    <div className="absolute -right-4 -top-4 opacity-10 pointer-events-none">
                        <Sparkles size={80} className="text-airbnb-gold" />
                    </div>
                    <div className="flex justify-between items-center relative z-10">
                        <h1 className="text-base sm:text-xl font-black flex items-center gap-2 tracking-tight">
                            <div className="p-1.5 bg-white/10 rounded-xl border border-white/10 flex-shrink-0">
                                <Home className="w-4 h-4 text-airbnb-gold" />
                            </div>
                            Modifier le bien
                        </h1>
                        <div className="flex items-center gap-2">
                            {[1, 2, 3].map(s => (
                                <div key={s} className={`h-2 rounded-full transition-all duration-300 ${s === currentStep ? 'bg-airbnb-gold w-6' : s < currentStep ? 'bg-white/60 w-2' : 'bg-white/20 w-2'}`} />
                            ))}
                        </div>
                    </div>
                    <div className="w-full bg-white/10 h-1 mt-3 rounded-full overflow-hidden">
                        <div className="bg-airbnb-gold h-full rounded-full transition-all duration-500" style={{ width: `${(currentStep / 3) * 100}%` }} />
                    </div>
                    <p className="text-[10px] text-white/40 font-bold uppercase tracking-widest mt-1.5">Étape {currentStep} / 3</p>
                </div>

                {/* ===== MESSAGE ===== */}
                {message && (
                    <div className={`mx-4 mt-4 p-3 rounded-2xl flex gap-2 text-sm font-medium ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-100' : 'bg-red-50 text-red-700 border border-red-100'}`}>
                        {message.type === 'success' ? <Check className="w-4 h-4 flex-shrink-0 mt-0.5" /> : <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />}
                        {message.text}
                    </div>
                )}

                {/* ===== FORM BODY ===== */}
                <div className="px-4 py-5 sm:px-8 sm:py-7">

                    {/* ─── STEP 1 ─── */}
                    {currentStep === 1 && (
                        <div className="space-y-4 animate-fade-in">
                            <div className="flex items-center gap-2 mb-1">
                                <div className="w-1 h-5 bg-airbnb-gold rounded-full" />
                                <h2 className="text-sm sm:text-base font-black text-gray-900 uppercase tracking-widest">Informations</h2>
                            </div>

                            <div>
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Titre de l'annonce</label>
                                <input
                                    name="titre"
                                    value={formData.titre}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-airbnb-green/10 focus:border-airbnb-green outline-none font-semibold text-gray-900 text-sm transition-all"
                                    placeholder="Ex: Superbe Appartement S+2..."
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Type</label>
                                    <div className="flex">
                                        <span className="flex-shrink-0 bg-airbnb-green/10 border border-gray-100 border-r-0 px-3 py-3.5 rounded-l-2xl text-airbnb-green font-black text-xs">S+</span>
                                        <input
                                            type="number" min="1" max="20"
                                            value={nombreSPlus}
                                            onChange={(e) => setNombreSPlus(Number(e.target.value))}
                                            className="w-full min-w-0 px-3 py-3.5 bg-gray-50 border border-gray-100 rounded-r-2xl focus:ring-2 focus:ring-airbnb-green/10 focus:border-airbnb-green outline-none font-black text-gray-900 text-sm transition-all"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Prix / mois</label>
                                    <div className="relative">
                                        <input
                                            type="number" name="prix"
                                            value={formData.prix}
                                            onChange={handleInputChange}
                                            className="w-full px-4 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-airbnb-green/10 focus:border-airbnb-green outline-none font-black text-gray-900 text-sm transition-all pr-9"
                                            placeholder="0"
                                        />
                                        <span className="absolute right-3 top-1/2 -translate-y-1/2 font-black text-airbnb-green text-[10px]">DT</span>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Description</label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleInputChange}
                                    rows={5}
                                    placeholder="Décrivez les atouts de votre logement..."
                                    className="w-full px-4 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-airbnb-green/10 focus:border-airbnb-green outline-none text-gray-900 text-sm transition-all resize-none"
                                />
                            </div>
                        </div>
                    )}

                    {/* ─── STEP 2 ─── */}
                    {currentStep === 2 && (
                        <div className="space-y-4 animate-fade-in">
                            <div className="flex items-center gap-2 mb-1">
                                <div className="w-1 h-5 bg-airbnb-gold rounded-full" />
                                <h2 className="text-sm sm:text-base font-black text-gray-900 uppercase tracking-widest">Localisation</h2>
                            </div>

                            <div className="flex gap-2">
                                <input
                                    name="adresse"
                                    value={formData.adresse}
                                    onChange={handleInputChange}
                                    onKeyDown={handleAddressKeyDown}
                                    className="flex-1 min-w-0 px-4 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-airbnb-green/10 focus:border-airbnb-green outline-none text-sm font-medium transition-all"
                                    placeholder="Rechercher une adresse..."
                                />
                                <button
                                    type="button" onClick={searchAddress}
                                    className="flex-shrink-0 bg-airbnb-green text-white px-4 py-3.5 rounded-2xl hover:bg-airbnb-dark transition-all active:scale-95"
                                >
                                    <Search className="w-4 h-4" />
                                </button>
                            </div>

                            <div className="rounded-2xl overflow-hidden border border-gray-100 relative z-0" style={{ height: 260 }}>
                                <MapContainer center={mapCenter} zoom={13} style={{ height: '100%', width: '100%' }}>
                                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap" />
                                    <LocationMarker
                                        position={formData.localisation.latitude ? [parseFloat(formData.localisation.latitude), parseFloat(formData.localisation.longitude)] : null}
                                        setPosition={(pos) => setFormData(p => ({ ...p, localisation: { latitude: pos[0].toString(), longitude: pos[1].toString() } }))}
                                        onLocationSelect={handleLocationSelect}
                                    />
                                </MapContainer>
                                {!formData.localisation.latitude && (
                                    <div className="absolute top-2 left-1/2 -translate-x-1/2 bg-white/95 backdrop-blur px-3 py-1.5 rounded-xl shadow-lg text-xs text-airbnb-green z-[1000] border border-airbnb-gold/20 font-bold whitespace-nowrap">
                                        📍 Appuyez sur la carte pour vous localiser
                                    </div>
                                )}
                            </div>
                            {formData.localisation.latitude && (
                                <p className="text-xs text-airbnb-green font-bold">✅ Position enregistrée</p>
                            )}
                        </div>
                    )}

                    {/* ─── STEP 3 ─── */}
                    {currentStep === 3 && (
                        <div className="space-y-5 animate-fade-in">
                            <div className="flex items-center gap-2 mb-1">
                                <div className="w-1 h-5 bg-airbnb-gold rounded-full" />
                                <h2 className="text-sm sm:text-base font-black text-gray-900 uppercase tracking-widest">Photos & Équipements</h2>
                            </div>

                            <div
                                className="border-2 border-dashed border-airbnb-gold/30 rounded-2xl p-6 text-center cursor-pointer hover:bg-gray-50 active:scale-[0.98] transition-all"
                                onClick={() => document.getElementById('file-input')?.click()}
                            >
                                <ImageIcon className="w-8 h-8 text-airbnb-gold mx-auto mb-2" />
                                <p className="text-sm font-bold text-gray-600">Ajouter de nouvelles photos</p>
                                <input id="file-input" type="file" multiple accept="image/*"
                                    onChange={(e) => handleFileSelect(Array.from(e.target.files || []))}
                                    className="hidden"
                                />
                            </div>

                            {/* Existing Images */}
                            {formData.existingImages.length > 0 && (
                                <div>
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Photos actuelles</p>
                                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                                        {formData.existingImages.map((src, i) => (
                                            <div key={i} className="relative aspect-square rounded-xl overflow-hidden border border-gray-100 group">
                                                <img src={src} className="w-full h-full object-cover transition-transform group-hover:scale-110" alt="" />
                                                <button type="button" onClick={() => removeExistingImage(i)}
                                                    className="absolute top-1 right-1 bg-rose-500/80 text-white p-1 rounded-lg hover:bg-rose-600 transition-colors">
                                                    <Trash2 className="w-3 h-3" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* New Images */}
                            {newImagePreviews.length > 0 && (
                                <div>
                                    <p className="text-[10px] font-black text-airbnb-green uppercase tracking-widest mb-2">Nouvelles photos</p>
                                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                                        {newImagePreviews.map((src, i) => (
                                            <div key={i} className="relative aspect-square rounded-xl overflow-hidden border-2 border-airbnb-green shadow-lg shadow-airbnb-green/10">
                                                <img src={src} className="w-full h-full object-cover" alt="" />
                                                <button type="button" onClick={() => removeNewImage(i)}
                                                    className="absolute top-1 right-1 bg-black/60 text-white p-1 rounded-lg">
                                                    <X className="w-3 h-3" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div>
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Équipements</label>
                                <div className="grid grid-cols-2 gap-2">
                                    {EQUIPEMENTS_DISPONIBLES.map(item => (
                                        <label key={item}
                                            className={`flex items-center gap-2 cursor-pointer p-3 rounded-xl border transition-colors text-sm select-none ${formData.equipements.includes(item)
                                                ? 'bg-airbnb-green/5 border-airbnb-green/20 text-airbnb-green font-bold'
                                                : 'bg-gray-50 border-gray-100 text-gray-700'
                                                }`}
                                        >
                                            <div className={`w-4 h-4 rounded-md flex items-center justify-center flex-shrink-0 border-2 transition-colors ${formData.equipements.includes(item) ? 'bg-airbnb-green border-airbnb-green' : 'border-gray-300'}`}>
                                                {formData.equipements.includes(item) && <Check className="w-2.5 h-2.5 text-white" />}
                                            </div>
                                            <input type="checkbox" checked={formData.equipements.includes(item)} onChange={() => handleEquipementToggle(item)} className="hidden" />
                                            <span className="truncate text-xs sm:text-sm">{item}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ===== NAV BUTTONS ===== */}
                    <div className="flex gap-3 mt-6 pt-5 border-t border-gray-50">
                        <button
                            type="button"
                            onClick={() => setCurrentStep(prev => prev - 1)}
                            className={`flex items-center gap-1.5 px-4 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${currentStep === 1 ? 'invisible' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
                        >
                            <ChevronLeft className="w-4 h-4" /> {t.back || 'Retour'}
                        </button>

                        <div className="flex-1" />

                        {currentStep < 3 ? (
                            <button
                                type="button"
                                onClick={() => setCurrentStep(prev => prev + 1)}
                                disabled={(currentStep === 1 && !isStep1Valid) || (currentStep === 2 && !isStep2Valid)}
                                className="flex items-center gap-2 px-6 py-3 bg-airbnb-green text-white rounded-2xl hover:bg-airbnb-dark disabled:opacity-40 font-black text-xs uppercase tracking-widest shadow-lg transition-all active:scale-95"
                            >
                                Suivant <ChevronRight className="w-4 h-4 text-airbnb-gold" />
                            </button>
                        ) : (
                            <button
                                type="button"
                                onClick={handleSubmit}
                                disabled={submitting}
                                className="flex items-center gap-2 px-6 py-3 bg-airbnb-green text-white rounded-2xl hover:bg-airbnb-dark disabled:opacity-40 font-black text-xs uppercase tracking-widest shadow-lg transition-all active:scale-95"
                            >
                                {submitting ? 'Mise à jour...' : <><span>Enregistrer</span><Check className="w-4 h-4 text-airbnb-gold" /></>}
                            </button>
                        )}
                    </div>

                </div>
            </div>
            <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fade-in { animation: fadeIn 0.2s ease-out; }
      `}</style>
        </div>
    );
}

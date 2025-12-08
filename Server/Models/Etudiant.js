
import mongoose from 'mongoose';

const EtudiantSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User", 
    required: true 
  },
  
  faculte: {
    id: { type: Number, required: true },
    nom: { type: String, required: true },
    universite: { type: String, required: true },
    ville: { type: String, required: true },
    coords: {
      type: [Number],
      required: true,
      validate: {
        validator: function(coords) {
          return coords.length === 2 && 
                 typeof coords[0] === 'number' && 
                 typeof coords[1] === 'number';
        },
        message: 'Les coordonnées doivent être [longitude, latitude]'
      }
    }
  },
  
  // Autres champs
  preferences: {
    budgetMax: { type: Number, default: 500 },
    distanceMax: { type: Number, default: 5 }, // en km
    modeTransport: { 
      type: String, 
      enum: ['pieds', 'velo', 'transport', 'voiture'], 
      default: 'transport' 
    },
    typeLogement: [{ type: String }],
    chambresMin: { type: Number, default: 1 }
  },
  
  // Historique
  favoris: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Home'
  }],
  
  derniereRecherche: Date
}, {
  timestamps: true
});

const Etudiant = mongoose.model('Etudiant', EtudiantSchema);
export default Etudiant;
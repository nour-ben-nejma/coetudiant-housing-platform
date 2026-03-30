import mongoose from 'mongoose';

const EtudiantSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true  // Un User = un Etudiant max
  },

  faculte: {
    id: { type: Number, required: true },
    nom: { type: String, required: true },
    universite: { type: String, required: true },
    ville: { type: String, required: true },
    coords: {
      type: [Number], // [longitude, latitude]
      required: true,
      index: '2dsphere', // Important pour les requêtes géospatiales !
      validate: {
        validator: function (coords) {
          return Array.isArray(coords) &&
            coords.length === 2 &&
            typeof coords[0] === 'number' &&
            typeof coords[1] === 'number';
        },
        message: 'Les coordonnées doivent être [longitude, latitude]'
      }
    }
  },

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

  cardNumber: { type: String, required: true },

  // Champ renommé en anglais + index pour performances
  favorites: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Home'
  }],

  derniereRecherche: {
    type: Date
  }

}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Index composé pour accélérer les recherches par étudiant + favoris
EtudiantSchema.index({ userId: 1 });
EtudiantSchema.index({ favorites: 1 });
// Index géospatial sur les coords de la fac
EtudiantSchema.index({ "faculte.coords": "2dsphere" });

const Etudiant = mongoose.model('Etudiant', EtudiantSchema);
export default Etudiant;
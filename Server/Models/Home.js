import mongoose from 'mongoose';

const homeSchema = new mongoose.Schema({
  titre: {
    type: String,
    required: [true, 'Le titre est obligatoire'],
    trim: true,
    maxlength: [100, 'Le titre ne peut pas dépasser 100 caractères']
  },
  description: {
    type: String,
    required: [true, 'La description est obligatoire'],
    trim: true,
    maxlength: [2000, 'La description ne peut pas dépasser 2000 caractères']
  },
  prix: {
    type: Number,
    required: [true, 'Le prix est obligatoire'],
    min: [0, 'Le prix ne peut pas être négatif']
  },
  surface: {
    type: Number,
    required: [true, 'La surface est obligatoire'],
    min: [0, 'La surface ne peut pas être négative']
  },
  nombrePieces: {
    type: Number,
    required: true,
    min: 1,
    default: 1
  },
  nombreChambres: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  },
  nombreSallesDeBain: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  },
  images: [{
    type: String // Changé de Object à String pour les URLs
  }],
  adresse: {
    rue: {
      type: String,
      required: true,
      trim: true
    },
    ville: {
      type: String,
      required: true,
      trim: true
    },
    codePostal: {
      type: String,
      required: true,
      trim: true
    },
    pays: {
      type: String,
      default: 'France',
      trim: true
    }
  },
  localisation: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
    }
  },
  type: {
    type: String,
    required: true,
    enum: {
      values: ['Maison', 'Appartement', 'Studio', 'Villa', 'Duplex', 'Loft', 'T1', 'T2', 'T3', 'T4', 'Chambre'],
      message: 'Le type {VALUE} n\'est pas supporté'
    }
  },
  equipements: [{
    type: String
  }],
  statut: {
    type: String,
    enum: ['disponible', 'loué', 'indisponible'],
    default: 'disponible'
  },
  proprietaireId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: {
    createdAt: 'dateCreation',
    updatedAt: 'dateModification'
  }
});

// Index pour les recherches géospatiales
homeSchema.index({ 'localisation': '2dsphere' });

// Index pour les recherches textuelles
homeSchema.index({
  titre: 'text',
  description: 'text',
  'adresse.ville': 'text'
});

const Home = mongoose.model('Home', homeSchema);

export default Home;
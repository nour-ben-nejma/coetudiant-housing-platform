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
    validate: {
      validator: function (v) {
        return /^S\+\d+$/.test(v);
      },
      message: 'Le type {VALUE} n\'est pas supporté (ex: S+1, S+2)'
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
import express from 'express';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import Home from '../Models/Home.js';
import Proprietaire from '../Models/Proprietaire.js';

import authMiddleware from '../Middleware/auth.js';

const router = express.Router();

// Protéger toutes les routes de gestion des maisons
router.use(authMiddleware);

// Configuration de Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Configuration de multer
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Seules les images sont autorisées'), false);
    }
  }
});

// Fonction pour uploader une image vers Cloudinary
const uploadToCloudinary = async (fileBuffer) => {
  return new Promise((resolve, reject) => {
    cloudinary.uploader.upload_stream(
      {
        resource_type: 'image',
        folder: 'house_rentals',
        quality: 'auto',
        fetch_format: 'auto'
      },
      (error, result) => {
        if (error) reject(error);
        else resolve(result.secure_url);
      }
    ).end(fileBuffer);
  });
};

// POST /api/homes/registration - Ajouter une maison
router.post('/registration', upload.array('images', 10), async (req, res) => {
  try {
    console.log('📥 Données reçues:', req.body);

    const {
      titre,
      description,
      prix,
      surface,
      nombrePieces,
      nombreChambres,
      nombreSallesDeBain,
      adresse,
      localisation,
      type,
      equipements,
      proprietaireId
    } = req.body;

    // Validation
    if (!titre || !prix || !surface || !type || !proprietaireId) {
      return res.status(400).json({
        success: false,
        message: 'Champs obligatoires manquants'
      });
    }

    // Parse l'adresse
    let parsedAddress;
    try {
      parsedAddress = JSON.parse(adresse);
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: "Format d'adresse invalide"
      });
    }

    if (!parsedAddress.rue || !parsedAddress.ville || !parsedAddress.codePostal) {
      return res.status(400).json({
        success: false,
        message: "Adresse incomplète"
      });
    }

    // Upload des images
    let imageUrls = [];
    if (req.files && req.files.length > 0) {
      try {
        for (const file of req.files) {
          const imageUrl = await uploadToCloudinary(file.buffer);
          imageUrls.push(imageUrl);
        }
      } catch (uploadError) {
        return res.status(500).json({
          success: false,
          message: 'Erreur upload images'
        });
      }
    }

    // Parse localisation
    let localisationData = null;
    if (localisation) {
      try {
        const parsedLocalisation = JSON.parse(localisation);
        if (parsedLocalisation.coordinates && parsedLocalisation.coordinates.length === 2) {
          localisationData = {
            type: 'Point',
            coordinates: [
              Number(parsedLocalisation.coordinates[0]),
              Number(parsedLocalisation.coordinates[1])
            ]
          };
        }
      } catch (error) {
        console.warn('Localisation invalide');
      }
    }

    // Parse équipements
    let parsedEquipements = [];
    if (equipements) {
      try {
        parsedEquipements = JSON.parse(equipements);
      } catch (error) {
        parsedEquipements = [];
      }
    }

    // Validation numérique
    const prixNum = Number(prix);
    const surfaceNum = Number(surface);
    const nombrePiecesNum = Number(nombrePieces) || 1;
    const nombreChambresNum = Number(nombreChambres) || 0;
    const nombreSallesDeBainNum = Number(nombreSallesDeBain) || 0;

    if (isNaN(prixNum) || isNaN(surfaceNum)) {
      return res.status(400).json({
        success: false,
        message: 'Valeurs numériques invalides'
      });
    }

    // Vérifier/créer propriétaire
    let proprietaire = await Proprietaire.findOne({ userId: proprietaireId });
    if (!proprietaire) {
      proprietaire = new Proprietaire({
        userId: proprietaireId,
        homesId: []
      });
      await proprietaire.save();
    }

    // Créer la maison
    const newHome = new Home({
      titre: titre.trim(),
      description: description?.trim() || '',
      prix: prixNum,
      surface: surfaceNum,
      nombrePieces: nombrePiecesNum,
      nombreChambres: nombreChambresNum,
      nombreSallesDeBain: nombreSallesDeBainNum,
      images: imageUrls,
      adresse: {
        rue: parsedAddress.rue.trim(),
        ville: parsedAddress.ville.trim(),
        codePostal: parsedAddress.codePostal,
        pays: parsedAddress.pays || 'France'
      },
      localisation: localisationData,
      type,
      equipements: Array.isArray(parsedEquipements) ? parsedEquipements : [],
      proprietaireId
    });

    const savedHome = await newHome.save();

    // Ajouter au propriétaire
    proprietaire.homesId.push(savedHome._id);
    await proprietaire.save();

    return res.status(201).json({
      success: true,
      message: 'Maison ajoutée avec succès !',
      home: savedHome
    });

  } catch (error) {
    console.error("Erreur:", error);

    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Données invalides',
        errors
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// ============ ROUTES POUR RÉCUPÉRER LES PROPRIÉTÉS ============

// Route 1: Récupérer par userId dans les paramètres de route (/:userId)
router.get('/proprietaire/:userId', async (req, res) => {
  try {
    console.log('🔍 Route /proprietaire/:userId appelée');
    console.log('👤 userId:', req.params.userId);

    // Option 1: Via le modèle Proprietaire
    const proprietaire = await Proprietaire.findOne({ userId: req.params.userId })
      .populate('homesId');

    if (!proprietaire) {
      console.log('❌ Propriétaire non trouvé dans la collection Proprietaire');

      // Option 2: Chercher directement dans Home
      const homes = await Home.find({ proprietaireId: req.params.userId });
      console.log(`✅ ${homes.length} maisons trouvées directement dans Home`);

      return res.status(200).json({
        success: true,
        homes: homes
      });
    }

    console.log(`✅ ${proprietaire.homesId.length} maisons trouvées via Proprietaire`);
    return res.status(200).json({
      success: true,
      homes: proprietaire.homesId
    });

  } catch (error) {
    console.error('💥 Erreur:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// Route 2: Récupérer par query parameter (?userId=...)
router.get('/proprietaire', async (req, res) => {
  try {
    const { userId } = req.query;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'Le paramètre userId est requis'
      });
    }

    console.log('🔍 Route /proprietaire?userId= appelée');
    console.log('👤 userId:', userId);

    const homes = await Home.find({ proprietaireId: userId });

    return res.status(200).json({
      success: true,
      homes: homes
    });

  } catch (error) {
    console.error('Erreur:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// Route 3: Route de test pour toutes les propriétés d'un user (alternative)
router.get('/user/:userId/properties', async (req, res) => {
  try {
    const homes = await Home.find({ proprietaireId: req.params.userId });

    return res.status(200).json({
      success: true,
      data: homes
    });
  } catch (error) {
    console.error('Erreur:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// ============ ROUTES POUR MODIFIER/SUPPRIMER ============

// PATCH /api/homes/:id - Modifier une propriété
router.patch('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    console.log('🔄 Mise à jour maison:', id);
    console.log('📝 Données reçues:', updates);

    // Vérifier si la maison existe
    const existingHome = await Home.findById(id);
    if (!existingHome) {
      return res.status(404).json({
        success: false,
        message: 'Maison non trouvée'
      });
    }

    // Mettre à jour
    const updatedHome = await Home.findByIdAndUpdate(
      id,
      {
        ...updates,
        dateModification: Date.now()
      },
      { new: true, runValidators: true }
    );

    return res.status(200).json({
      success: true,
      message: 'Maison mise à jour avec succès',
      home: updatedHome
    });

  } catch (error) {
    console.error('Erreur mise à jour:', error);

    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Données invalides',
        errors
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// PATCH /api/homes/:id/equipements - Modifier uniquement les équipements
router.patch('/:id/equipements', async (req, res) => {
  try {
    const { id } = req.params;
    const { equipements } = req.body;

    if (!Array.isArray(equipements)) {
      return res.status(400).json({
        success: false,
        message: 'Les équipements doivent être un tableau'
      });
    }

    const updatedHome = await Home.findByIdAndUpdate(
      id,
      {
        equipements,
        dateModification: Date.now()
      },
      { new: true }
    );

    if (!updatedHome) {
      return res.status(404).json({
        success: false,
        message: 'Maison non trouvée'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Équipements mis à jour',
      home: updatedHome
    });

  } catch (error) {
    console.error('Erreur mise à jour équipements:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// PATCH /api/homes/:id/status - Modifier uniquement le statut
router.patch('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { statut } = req.body;

    const validStatus = ['disponible', 'loué', 'indisponible'];
    if (!validStatus.includes(statut)) {
      return res.status(400).json({
        success: false,
        message: 'Statut invalide'
      });
    }

    const updatedHome = await Home.findByIdAndUpdate(
      id,
      {
        statut,
        dateModification: Date.now()
      },
      { new: true }
    );

    if (!updatedHome) {
      return res.status(404).json({
        success: false,
        message: 'Maison non trouvée'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Statut mis à jour',
      home: updatedHome
    });

  } catch (error) {
    console.error('Erreur mise à jour statut:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// DELETE /api/homes/:id - Supprimer une propriété
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    console.log('🗑️ Suppression maison:', id);

    // Supprimer la maison
    const deletedHome = await Home.findByIdAndDelete(id);

    if (!deletedHome) {
      return res.status(404).json({
        success: false,
        message: 'Maison non trouvée'
      });
    }

    // Retirer la maison du propriétaire
    await Proprietaire.updateOne(
      { userId: deletedHome.proprietaireId },
      { $pull: { homesId: id } }
    );

    return res.status(200).json({
      success: true,
      message: 'Maison supprimée avec succès'
    });

  } catch (error) {
    console.error('Erreur suppression:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// GET /api/homes - Toutes les maisons (pour débogage)
router.get('/', async (req, res) => {
  try {
    const homes = await Home.find();

    return res.status(200).json({
      success: true,
      count: homes.length,
      homes
    });
  } catch (error) {
    console.error('Erreur:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// GET /api/homes/:id - Une maison spécifique
router.get('/:id', async (req, res) => {
  try {
    const home = await Home.findById(req.params.id);

    if (!home) {
      return res.status(404).json({
        success: false,
        message: 'Maison non trouvée'
      });
    }

    return res.status(200).json({
      success: true,
      home
    });
  } catch (error) {
    console.error('Erreur:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

export default router;
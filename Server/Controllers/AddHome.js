import express from 'express';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import Home from '../Models/Home.js';
import Proprietaire from '../Models/Proprietaire.js';

const router = express.Router();

// Configuration de Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Configuration de multer pour l'upload de fichiers
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max
  },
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
        if (error) {
          reject(error);
        } else {
          resolve(result.secure_url);
        }
      }
    ).end(fileBuffer);
  });
};

// POST /api/homes/registration - Ajouter une maison avec upload d'images
router.post('/registration', upload.array('images', 10), async (req, res) => {
  try {
    console.log('📥 Données reçues:', req.body);
    console.log('📁 Fichiers reçus:', req.files?.length || 0);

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

    // Validation des champs obligatoires
    if (!titre || !prix || !surface || !type || !proprietaireId) {
      console.log('❌ Champs manquants:', { titre, prix, surface, type, proprietaireId });
      return res.status(400).json({
        success: false,
        message: 'Les champs titre, prix, surface, type et proprietaireId sont obligatoires.'
      });
    }

    if (!adresse) {
      return res.status(400).json({
        success: false,
        message: "L'adresse est requise."
      });
    }

    // Parse l'adresse (elle est envoyée comme string JSON)
    let parsedAddress;
    try {
      parsedAddress = JSON.parse(adresse);
      console.log('📍 Adresse parsée:', parsedAddress);
    } catch (error) {
      console.error('❌ Erreur parsing adresse:', error);
      return res.status(400).json({
        success: false,
        message: "Format d'adresse invalide."
      });
    }

    if (!parsedAddress.rue || !parsedAddress.ville || !parsedAddress.codePostal) {
      return res.status(400).json({
        success: false,
        message: "L'adresse complète (rue, ville, code postal) est requise."
      });
    }

    // Upload des images vers Cloudinary
    let imageUrls = [];
    if (req.files && req.files.length > 0) {
      console.log('📸 Upload de', req.files.length, 'images vers Cloudinary');
      try {
        for (const file of req.files) {
          console.log('🔄 Upload image:', file.originalname);
          const imageUrl = await uploadToCloudinary(file.buffer);
          imageUrls.push(imageUrl);
          console.log('✅ Image uploadée:', imageUrl);
        }
      } catch (uploadError) {
        console.error('❌ Erreur upload Cloudinary:', uploadError);
        return res.status(500).json({
          success: false,
          message: 'Erreur lors de l\'upload des images'
        });
      }
    } else {
      console.log('ℹ️ Aucune image à uploader');
    }

    // Gestion de la localisation
    let localisationData = null;
    if (localisation) {
      try {
        const parsedLocalisation = JSON.parse(localisation);
        console.log('🗺️ Localisation parsée:', parsedLocalisation);

        if (parsedLocalisation.coordinates && parsedLocalisation.coordinates.length === 2) {
          localisationData = {
            type: 'Point',
            coordinates: [
              Number(parsedLocalisation.coordinates[0]), // longitude
              Number(parsedLocalisation.coordinates[1])  // latitude
            ]
          };
          console.log('✅ Localisation configurée:', localisationData);
        }
      } catch (error) {
        console.warn('⚠️ Format de localisation invalide:', error.message);
      }
    }

    // Parse les équipements
    let parsedEquipements = [];
    if (equipements) {
      try {
        parsedEquipements = JSON.parse(equipements);
        console.log('🔧 Équipements parsés:', parsedEquipements);
      } catch (error) {
        console.warn('⚠️ Format d\'équipements invalide, utilisation par défaut');
        parsedEquipements = [];
      }
    }

    // Validation des types numériques
    const prixNum = Number(prix);
    const surfaceNum = Number(surface);
    const nombrePiecesNum = Number(nombrePieces) || 1;
    const nombreChambresNum = Number(nombreChambres) || 0;
    const nombreSallesDeBainNum = Number(nombreSallesDeBain) || 0;

    if (isNaN(prixNum) || isNaN(surfaceNum) || isNaN(nombrePiecesNum) || isNaN(nombreChambresNum) || isNaN(nombreSallesDeBainNum)) {
      return res.status(400).json({
        success: false,
        message: 'Les champs numériques doivent contenir des valeurs valides.'
      });
    }

    // Vérifier si le propriétaire existe
    let proprietaire = await Proprietaire.findOne({ userId: proprietaireId });
    console.log('👤 Propriétaire trouvé:', proprietaire);

    // Si le propriétaire n'existe pas, le créer
    if (!proprietaire) {
      console.log('👤 Création d\'un nouveau propriétaire');
      proprietaire = new Proprietaire({
        userId: proprietaireId,
        homesId: []
      });
      await proprietaire.save();
      console.log('✅ Nouveau propriétaire créé:', proprietaire._id);
    }

    // Création de la nouvelle maison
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

    console.log('🏠 Création de la maison:', newHome);

    const savedHome = await newHome.save();
    console.log('✅ Maison sauvegardée avec ID:', savedHome._id);

    // Ajouter la maison au propriétaire
    proprietaire.homesId.push(savedHome._id);
    await proprietaire.save();
    console.log('✅ Maison ajoutée au propriétaire');

    return res.status(201).json({
      success: true,
      message: 'Maison ajoutée avec succès !',
      home: savedHome
    });

  } catch (error) {
    console.error("❌ Erreur lors de l'ajout de la maison :", error);

    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      console.error('❌ Erreurs de validation:', errors);
      return res.status(400).json({
        success: false,
        message: 'Données invalides',
        errors
      });
    }

    if (error.code === 11000) {
      console.error('❌ Duplicate key error:', error);
      return res.status(400).json({
        success: false,
        message: 'Une maison avec ces informations existe déjà.'
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Erreur serveur interne',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// GET /api/homes/proprietaire/:userId - Récupérer les maisons d'un propriétaire
// Route avec paramètre query (recommandé)
router.get('/proprietaire', async (req, res) => {
  try {
    const { userId } = req.query;
    
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'Le paramètre userId est requis'
      });
    }
    
    const proprietaire = await Proprietaire.findOne({ userId })
      .populate('homesId');
    if (!proprietaire) {
      return res.status(404).json({
        success: false,
        message: 'Propriétaire non trouvé'
      });
    }

    return res.status(200).json({
      success: true,
      homes: proprietaire.homesId
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des maisons du propriétaire:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur interne'
    });
  }
});
// routes/home.js - AJOUTEZ CES ROUTES :

// GET /api/homes/proprietaire/:userId - Existant
router.get('/proprietaire/:userId', async (req, res) => {
  try {
    console.log('🔍 Recherche propriétaire avec userId:', req.params.userId);
    
    const proprietaire = await Proprietaire.findOne({ userId: req.params.userId })
      .populate('homesId');
    
    if (!proprietaire) {
      console.log('❌ Propriétaire non trouvé');
      return res.status(404).json({
        success: false,
        message: 'Propriétaire non trouvé'
      });
    }

    console.log(`✅ ${proprietaire.homesId.length} maisons trouvées`);
    return res.status(200).json({
      success: true,
      data: proprietaire.homesId
    });
  } catch (error) {
    console.error('💥 Erreur:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur interne'
    });
  }
});

// GET /api/homes/proprietaire/all - Pour débogage (toutes les maisons d'un user)
router.get('/proprietaire-all/:userId', async (req, res) => {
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
      message: 'Erreur serveur interne'
    });
  }
});

// GET /api/homes/my-properties - Route alternative avec auth middleware
router.get('/my-properties', async (req, res) => {
  try {
    // Cette route nécessite le middleware d'authentification
    if (!req.user || !req.user.userId) {
      return res.status(401).json({
        success: false,
        message: 'Non autorisé'
      });
    }

    const homes = await Home.find({ proprietaireId: req.user.userId });
    return res.status(200).json({
      success: true,
      data: homes
    });
  } catch (error) {
    console.error('Erreur:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur interne'
    });
  }
});
// GET /api/homes - Récupérer toutes les maisons
router.get('/', async (req, res) => {
  try {
    const homes = await Home.find().populate('proprietaireId', 'email name');
    
    return res.status(200).json({
      success: true,
      homes
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des maisons:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur interne'
    });
  }
});

export default router;
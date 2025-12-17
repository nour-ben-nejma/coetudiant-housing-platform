// routes/home.js
import express from 'express';
import authMiddleware from '../Middleware/auth.js';
import Home from '../Models/Home.js';

const router = express.Router();

// Route de test d'authentification
router.get('/test-auth', authMiddleware, (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Authentification réussie!',
    userId: req.userId,
    user: req.user,
  });
});

// === NOUVELLE ROUTE POUR LES DÉTAILS D'UNE PROPRIÉTÉ ===
// Utilisée par ton composant PropertyDetails
router.get('/home/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`\n🏠 [DETAILS] Recherche propriété ID: ${id}`);

    const property = await Home.findById(id)
      .populate('proprietaireId', 'nom prenom email') // On récupère les infos du propriétaire
      .lean();

    if (!property) {
      console.log('❌ [DETAILS] Propriété non trouvée');
      return res.status(404).json({
        success: false,
        message: 'Logement non trouvé',
      });
    }

    console.log(`✅ [DETAILS] Propriété trouvée: ${property.titre}`);
    res.status(200).json(property);
  } catch (error) {
    console.error('💥 [DETAILS] Erreur:', error.message);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur',
    });
  }
});

// Route pour récupérer les propriétés de l'utilisateur connecté
router.get('/my-properties', authMiddleware, async (req, res) => {
  try {
    console.log('\n🏠 [MY-PROPERTIES] Début – userId:', req.userId);

    if (!req.userId) {
      return res.status(400).json({
        success: false,
        message: 'ID utilisateur manquant',
      });
    }

    const userId = req.userId.toString();

    // On cherche principalement avec userId (champ que tu crées à la création)
    let properties = await Home.find({ userId })
      .populate('proprietaireId', 'nom prenom email')
      .sort({ dateCreation: -1 })
      .lean();

    // Si rien trouvé, on tente avec proprietaireId (au cas où tu l’utilises ailleurs)
    if (properties.length === 0) {
      properties = await Home.find({ proprietaireId: req.userId })
        .populate('proprietaireId', 'nom prenom email')
        .sort({ dateCreation: -1 })
        .lean();
    }

    console.log(`✅ [MY-PROPERTIES] ${properties.length} propriété(s) trouvée(s)`);
    
    res.status(200).json({
      success: true,
      count: properties.length,
      data: properties,
      message: `${properties.length} propriété${properties.length !== 1 ? 's' : ''} trouvée${properties.length !== 1 ? 's' : ''}`,
    });
  } catch (error) {
    console.error('💥 [MY-PROPERTIES] Erreur:', error.message);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur',
    });
  }
});

// Route pour créer une propriété
router.post('/', authMiddleware, async (req, res) => {
  try {
    console.log('🏠 [CREATE] Création pour userId:', req.userId);

    const propertyData = {
      ...req.body,
      userId: req.userId,           // Champ principal
      proprietaireId: req.userId,    // Pour la population
      dateCreation: new Date(),
    };

    const newProperty = await Home.create(propertyData);
    const populatedProperty = await Home.findById(newProperty._id)
      .populate('proprietaireId', 'nom prenom email');

    console.log('✅ [CREATE] Propriété créée avec succès');

    res.status(201).json({
      success: true,
      message: 'Propriété créée avec succès',
      data: populatedProperty,
    });
  } catch (error) {
    console.error('💥 [CREATE] Erreur:', error.message);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
});

export default router;
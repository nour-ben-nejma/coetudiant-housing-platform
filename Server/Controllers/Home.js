// routes/home.js
import express from 'express';
import authMiddleware from '../Middleware/auth.js';
import Home from '../Models/Home.js';

const router = express.Router();

// Route de test d'authentification
router.get('/test-auth', authMiddleware, (req, res) => {
  console.log('✅ [TEST-AUTH] Route appelée avec succès');
  
  res.status(200).json({
    success: true,
    message: 'Authentification réussie!',
    timestamp: new Date().toISOString(),
    user: req.user,
    userId: req.userId,
    tokenInfo: {
      exp: req.decodedToken?.exp ? new Date(req.decodedToken.exp * 1000).toISOString() : null,
      iat: req.decodedToken?.iat ? new Date(req.decodedToken.iat * 1000).toISOString() : null
    },
    headers: {
      authorization: req.headers.authorization ? 'Présent' : 'Absent'
    }
  });
});

// Route pour récupérer les propriétés de l'utilisateur
router.get('/my-properties', authMiddleware, async (req, res) => {
  try {
    console.log('\n🏠 [MY-PROPERTIES] === DÉBUT ===');
    console.log('🏠 [MY-PROPERTIES] req.userId:', req.userId);
    console.log('🏠 [MY-PROPERTIES] req.user:', req.user);
    console.log('🏠 [MY-PROPERTIES] Query params:', req.query);
    
    if (!req.userId) {
      console.log('❌ [MY-PROPERTIES] ERROR: req.userId est undefined!');
      return res.status(400).json({
        success: false,
        message: 'ID utilisateur manquant'
      });
    }

    const userId = req.userId.toString();
    console.log(`🏠 [MY-PROPERTIES] Recherche pour userId: ${userId}`);
    
    // Rechercher dans la base de données
    let properties = [];
    
    // Essayer différents champs possibles
    const searchFields = ['userId', 'user', 'owner', 'proprietaire', 'createdBy', 'author', 'creator'];
    
    for (const field of searchFields) {
      try {
        const query = { [field]: userId };
        console.log(`🔍 [MY-PROPERTIES] Essai avec ${field}:`, query);
        
        const results = await Home.find(query);
        console.log(`🔍 [MY-PROPERTIES] Résultats: ${results.length} propriétés`);
        
        if (results.length > 0) {
          properties = results;
          console.log(`✅ [MY-PROPERTIES] Trouvé avec champ: ${field}`);
          break;
        }
      } catch (err) {
        console.log(`⚠️  [MY-PROPERTIES] Champ ${field} non disponible:`, err.message);
      }
    }
    
    // Si aucune propriété trouvée, vérifier s'il y a des propriétés dans la base
    if (properties.length === 0) {
      const totalHomes = await Home.countDocuments();
      console.log(`ℹ️  [MY-PROPERTIES] Aucune propriété trouvée. Total dans la base: ${totalHomes}`);
      
      // Afficher un exemple pour comprendre la structure
      if (totalHomes > 0) {
        const sample = await Home.findOne();
        console.log('🏠 [MY-PROPERTIES] Exemple de propriété:', JSON.stringify(sample, null, 2));
      }
    }
    
    console.log(`✅ [MY-PROPERTIES] ${properties.length} propriétés trouvées`);
    console.log('🏠 [MY-PROPERTIES] === FIN ===\n');
    
    res.status(200).json({
      success: true,
      count: properties.length,
      data: properties,
      message: `${properties.length} propriété${properties.length !== 1 ? 's' : ''} trouvée${properties.length !== 1 ? 's' : ''}`
    });
    
  } catch (error) {
    console.error('💥 [MY-PROPERTIES] Erreur:', error.message);
    console.error('💥 [MY-PROPERTIES] Stack:', error.stack);
    
    res.status(500).json({
      success: false,
      message: 'Erreur serveur',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Route pour créer une propriété
router.post('/', authMiddleware, async (req, res) => {
  try {
    console.log('🏠 [CREATE] Création propriété pour userId:', req.userId);
    
    // Ajouter l'userId à la propriété
    const propertyData = {
      ...req.body,
      userId: req.userId, // S'assurer que ce champ existe
      createdBy: req.userId,
      dateCreation: new Date()
    };
    
    const newProperty = await Home.create(propertyData);
    
    res.status(201).json({
      success: true,
      message: 'Propriété créée avec succès',
      data: newProperty
    });
  } catch (error) {
    console.error('Erreur création propriété:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

export default router;
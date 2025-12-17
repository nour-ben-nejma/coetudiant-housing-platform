import express from 'express';
import Etudiant from '../Models/Etudiant.js';
import Home from '../Models/Home.js';
import auth from '../Middleware/auth.js';

const router = express.Router();

// ==============================================
// 1. Récupérer la liste des favoris
// GET /api/favorites
// ==============================================
router.get('/', auth, async (req, res) => {
  try {
    const etudiant = await Etudiant.findOne({ userId: req.user._id })
      .populate({
        path: 'favorites',
        select: 'titre prix images adresse proprietaireId', // ← On sélectionne proprietaireId
        populate: {
          path: 'proprietaireId',           // ← On popule proprietaireId
          model: 'User',                    // ← Référence directe vers User
          select: 'firstName lastName phoneNumber', // ← Adaptez les champs selon votre modèle User
        },
      });

    if (!etudiant) {
      return res.status(404).json({
        success: false,
        message: 'Profil étudiant non trouvé',
      });
    }

    res.status(200).json({
      success: true,
      count: etudiant.favorites.length,
      data: etudiant.favorites,
    });
  } catch (error) {
    console.error('Erreur récupération favoris:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur',
    });
  }
});

// ==============================================
// 2. Ajouter un logement aux favoris
// POST /api/favorites/:homeId
// ==============================================
router.post('/:homeId', auth, async (req, res) => {
  try {
    const { homeId } = req.params;

    const home = await Home.findById(homeId);
    if (!home) {
      return res.status(404).json({
        success: false,
        message: 'Logement non trouvé',
      });
    }

    const etudiant = await Etudiant.findOne({ userId: req.user._id });
    if (!etudiant) {
      return res.status(404).json({
        success: false,
        message: 'Profil étudiant non trouvé',
      });
    }

    if (etudiant.favorites.some(id => id.toString() === homeId)) {
      return res.status(400).json({
        success: false,
        message: 'Ce logement est déjà dans vos favoris',
      });
    }

    etudiant.favorites.push(homeId);
    await etudiant.save();

    res.status(200).json({
      success: true,
      message: 'Logement ajouté aux favoris',
      data: { favoritesCount: etudiant.favorites.length },
    });
  } catch (error) {
    console.error('Erreur ajout favori:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur',
    });
  }
});

// ==============================================
// 3. Retirer un logement des favoris
// DELETE /api/favorites/:homeId
// ==============================================
router.delete('/:homeId', auth, async (req, res) => {
  try {
    const { homeId } = req.params;

    const etudiant = await Etudiant.findOne({ userId: req.user._id });
    if (!etudiant) {
      return res.status(404).json({
        success: false,
        message: 'Profil étudiant non trouvé',
      });
    }

    if (!etudiant.favorites.some(id => id.toString() === homeId)) {
      return res.status(400).json({
        success: false,
        message: 'Ce logement n’est pas dans vos favoris',
      });
    }

    etudiant.favorites = etudiant.favorites.filter(
      id => id.toString() !== homeId
    );
    await etudiant.save();

    res.status(200).json({
      success: true,
      message: 'Logement retiré des favoris',
      data: { favoritesCount: etudiant.favorites.length },
    });
  } catch (error) {
    console.error('Erreur suppression favori:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur',
    });
  }
});

// ==============================================
// 4. Vérifier si un logement est en favori
// GET /api/favorites/check/:homeId
// ==============================================
router.get('/check/:homeId', auth, async (req, res) => {
  try {
    const { homeId } = req.params;

    const etudiant = await Etudiant.findOne({ userId: req.user._id });
    if (!etudiant) {
      return res.status(404).json({
        success: false,
        message: 'Profil étudiant non trouvé',
      });
    }

    const isFavorite = etudiant.favorites.some(id => id.toString() === homeId);

    res.status(200).json({
      success: true,
      data: { homeId, isFavorite },
    });
  } catch (error) {
    console.error('Erreur vérification favori:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur',
    });
  }
});

export default router;
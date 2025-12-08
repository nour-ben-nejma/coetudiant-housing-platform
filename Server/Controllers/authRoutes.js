// routes/authRoutes.js - Extrait mis à jour
import express from 'express';
import FacultesService from '../services/FacultesService.js';

const router = express.Router();

/* ✅ ROUTE POUR OBTENIR TOUTES LES FACULTÉS (pour dropdown) */
router.get('/facultes', (req, res) => {
  try {
    console.log('📡 Requête GET /api/auth/facultes reçue');
    
    const facultes = FacultesService.getForSelect();
    
    console.log(`📊 Retourne ${facultes.length} facultés avec abréviations`);
    
    res.json({
      success: true,
      count: facultes.length,
      facultes: facultes
    });
    
  } catch (error) {
    console.error('❌ Erreur dans /facultes:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Erreur de chargement des facultés'
    });
  }
});

/* ✅ ROUTE POUR RECHERCHER FACULTÉS AVEC ABRÉVIATIONS */
router.get('/facultes/search', (req, res) => {
  try {
    const { q = '' } = req.query;
    
    console.log(`🔍 Recherche facultés: "${q}"`);
    
    if (!q || q.trim().length < 2) {
      return res.json({
        success: true,
        count: 0,
        message: 'Tapez au moins 2 caractères',
        facultes: [],
        suggestions: FacultesService.getSearchSuggestions(q).suggestions
      });
    }

    const results = FacultesService.searchFacultesAdvanced(q);
    const suggestions = FacultesService.getSearchSuggestions(q);
    
    res.json({
      success: true,
      count: results.length,
      query: q,
      facultes: results.map(f => ({
        id: f.id,
        nom: f.nom,
        universite: f.universite,
        ville: f.ville,
        coords: f.coords,
        abreviations: f.abreviations || []
      })),
      suggestions: suggestions.suggestions,
      searchType: results.length > 0 ? 'found' : 'no_results'
    });
    
  } catch (error) {
    console.error('❌ Erreur dans /facultes/search:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

/* ✅ NOUVELLE ROUTE : OBTENIR LES ABRÉVIATIONS POPULAIRES */
router.get('/facultes/abbreviations', (req, res) => {
  try {
    const popularAbbr = FacultesService.getPopularAbbreviations();
    
    res.json({
      success: true,
      count: popularAbbr.length,
      abbreviations: popularAbbr,
      message: 'Abréviations les plus courantes'
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

/* ✅ NOUVELLE ROUTE : OBTENIR LES STATISTIQUES */
router.get('/facultes/stats', (req, res) => {
  try {
    const stats = FacultesService.getStats();
    
    res.json({
      success: true,
      stats: stats
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

/* ✅ ROUTE POUR OBTENIR LES SUGGESTIONS DE RECHERCHE */
router.get('/facultes/suggestions', (req, res) => {
  try {
    const { q = '' } = req.query;
    const suggestions = FacultesService.getSearchSuggestions(q);
    
    res.json({
      success: true,
      query: q,
      suggestions: suggestions.suggestions,
      popular: suggestions.popular || []
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

export default router;
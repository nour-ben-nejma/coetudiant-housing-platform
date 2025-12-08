import User from '../Models/User.js';
import Joi from 'joi';
import bcrypt from 'bcryptjs';
import express from 'express';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';

dotenv.config(); // Charger les variables d'environnement
const router = express.Router();

router.post('/login', async (req, res) => {
  try {
    console.log('🔍 Données reçues:', req.body);
    console.log('🔍 Email reçu:', req.body.email);
    console.log('🔍 Password reçu:', req.body.password);
    
    const { email, password } = req.body;

    // Validation basique
    if (!email || !password) {
      console.log('❌ Email ou password manquant');
      return res.status(400).json({
        success: false,
        message: 'Email et mot de passe requis'
      });
    }

    // Recherche de l'utilisateur
    const user = await User.findOne({ email: email.trim().toLowerCase() });
    console.log('🔍 Utilisateur trouvé:', user ? 'OUI' : 'NON');
    
    if (!user) {
      console.log('❌ Utilisateur non trouvé pour email:', email);
      return res.status(401).json({
        success: false,
        message: 'Email ou mot de passe incorrect'
      });
    }

    // Vérification du mot de passe
    const isPasswordValid = await bcrypt.compare(password, user.password);
    console.log('🔍 Mot de passe valide:', isPasswordValid);
    
    if (!isPasswordValid) {
      console.log('❌ Mot de passe incorrect');
      return res.status(401).json({
        success: false,
        message: 'Email ou mot de passe incorrect'
      });
    }

    // Génération du token
    const token = jwt.sign(
      { userId: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    console.log('✅ Connexion réussie pour:', user.email);
    
    res.status(200).json({
      success: true,
      message: 'Connexion réussie',
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error('💥 Erreur login:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});
export default router;
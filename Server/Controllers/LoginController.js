import User from '../Models/User.js';
import Joi from 'joi';
import bcrypt from 'bcryptjs';
import express from 'express';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import admin from '../config/firebase-config.js';
import VerificationCode from '../Models/VerificationCode.js';
import { sendPasswordResetEmail } from '../services/mailService.js';

dotenv.config(); // Charger les variables d'environnement
const router = express.Router();

router.post('/login', async (req, res) => {
  try {
    console.log('🔍 Données reçues:', req.body);
    console.log('🔍 Email reçu:', req.body.email);
    console.log('🔍 Password reçu:', req.body.password);

    const { email, password, isFirebaseLogin, idToken } = req.body;

    let userEmail;

    // 🔥 VÉRIFICATION HYBRIDE AVEC FIREBASE ADMIN SDK
    if (isFirebaseLogin && idToken) {
      if (!admin.apps.length) {
        return res.status(500).json({ success: false, message: 'Veuillez ajouter votre serviceAccountKey.json dans Server/config/ comme défini dans firebase-config.js' });
      }
      try {
        const decodedToken = await admin.auth().verifyIdToken(idToken);
        userEmail = decodedToken.email;
        console.log('✅ Jeton Firebase vérifié avec succès pour:', userEmail);
      } catch (err) {
        console.error("❌ Token Firebase invalide ou expiré:", err);
        return res.status(401).json({ success: false, message: 'Authentification Firebase rejetée. Le jeton a expiré ou est falsifié.' });
      }
    } else {
      // 🟢 FLUX DE CONNEXION CLASSIQUE
      userEmail = email;
      if (!userEmail || !password) {
        console.log('❌ Email ou password manquant');
        return res.status(400).json({
          success: false,
          message: 'Email et mot de passe requis'
        });
      }
    }

    // Recherche de l'utilisateur
    const user = await User.findOne({ email: userEmail.trim().toLowerCase() });
    console.log('🔍 Utilisateur trouvé:', user ? 'OUI' : 'NON');

    if (!user) {
      console.log('❌ Utilisateur non trouvé pour email:', userEmail);
      return res.status(401).json({
        success: false,
        message: 'Email ou mot de passe incorrect'
      });
    }

    // Vérification de l'état du compte (Admin bypass cette vérification ou non ? Généralement Admin est approved direct)
    if (user.status === 'pending') {
      console.log('❌ Compte en attente:', email);
      return res.status(403).json({
        success: false,
        message: 'Votre compte est en attente d\'approbation par un administrateur.'
      });
    }

    if (user.status === 'rejected') {
      console.log('❌ Compte refusé:', email);
      return res.status(403).json({
        success: false,
        message: 'Votre demande d\'inscription a été refusée.'
      });
    }

    // Vérification du mot de passe uniquement si ce n'est PAS une connexion Sociale vérifiée par Firebase
    if (!isFirebaseLogin) {
      const isPasswordValid = await bcrypt.compare(password, user.password);
      console.log('🔍 Mot de passe valide:', isPasswordValid);

      if (!isPasswordValid) {
        console.log('❌ Mot de passe incorrect');
        return res.status(401).json({
          success: false,
          message: 'Email ou mot de passe incorrect'
        });
      }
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

// ✅ ROUTE: DEMANDE DE RÉINITIALISATION (ENVOI OTP)
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, message: 'Email requis' });

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      // Pour des raisons de sécurité, on peut répondre "Email envoyé" même si l'utilisateur n'existe pas
      // Mais dans un contexte scolaire/privé, on peut être plus explicite.
      return res.status(404).json({ success: false, message: 'Aucun compte associé à cet email.' });
    }

    // Générer un code 6 chiffres
    const code = Math.floor(100000 + Math.random() * 900000).toString();

    // Supprimer les anciens codes pour cet email
    await VerificationCode.deleteMany({ email: email.toLowerCase() });

    // Sauvegarder le nouveau code
    const newCode = new VerificationCode({ email: email.toLowerCase(), code });
    await newCode.save();

    // Envoyer l'email de réinitialisation
    const mailResult = await sendPasswordResetEmail(email, code);
    if (!mailResult.success) {
      return res.status(500).json({ success: false, message: 'Erreur lors de l\'envoi de l\'email' });
    }

    return res.status(200).json({ success: true, message: 'Code de réinitialisation envoyé !' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// ✅ ROUTE: VÉRIFIER L'OTP ET GÉNÉRER UN TOKEN DE RÉINITIALISATION
router.post('/verify-otp-reset', async (req, res) => {
  try {
    const { email, code } = req.body;
    if (!email || !code) {
      return res.status(400).json({ success: false, message: 'Email et code requis' });
    }

    const validCode = await VerificationCode.findOne({ email: email.toLowerCase(), code });
    if (!validCode) {
      return res.status(401).json({ success: false, message: 'Code invalide ou expiré' });
    }

    // Générer un token temporaire pour la réinitialisation (valable 15 min)
    const resetToken = jwt.sign(
      { email: email.toLowerCase(), purpose: 'password_reset' },
      process.env.JWT_SECRET,
      { expiresIn: '15m' }
    );

    // Supprimer le code après vérification réussie
    await VerificationCode.deleteOne({ _id: validCode._id });

    return res.status(200).json({ success: true, resetToken });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// ✅ ROUTE: RÉINITIALISER LE MOT DE PASSE
router.post('/reset-password', async (req, res) => {
  try {
    const { resetToken, newPassword } = req.body;
    if (!resetToken || !newPassword) {
      return res.status(400).json({ success: false, message: 'Données manquantes' });
    }

    // Vérifier le token
    let decoded;
    try {
      decoded = jwt.verify(resetToken, process.env.JWT_SECRET);
      if (decoded.purpose !== 'password_reset') {
        throw new Error('Token invalide');
      }
    } catch (err) {
      return res.status(401).json({ success: false, message: 'Session de réinitialisation expirée ou invalide' });
    }

    const email = decoded.email;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ success: false, message: 'Utilisateur introuvable' });
    }

    // Hash nouveau mot de passe
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    return res.status(200).json({ success: true, message: 'Mot de passe mis à jour avec succès !' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

export default router;
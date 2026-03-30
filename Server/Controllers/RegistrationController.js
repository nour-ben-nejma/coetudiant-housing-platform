import express from 'express';
import User from '../Models/User.js';
import Etudiant from '../Models/Etudiant.js';
import Proprietaire from '../Models/Proprietaire.js';
import bcrypt from 'bcryptjs';
import Joi from 'joi';
import admin from '../config/firebase-config.js';
import VerificationCode from '../Models/VerificationCode.js';
import { sendVerificationEmail } from '../services/mailService.js';

const router = express.Router();

const validateStudentRegistration = (data) => {
  const schema = Joi.object({
    // Informations utilisateur
    firstName: Joi.string().min(1).max(100).required(),
    lastName: Joi.string().min(1).max(100).required(),
    email: Joi.string().email().required(),
    phoneNumber: Joi.string().pattern(/^[0-9+\-\s()]{6,20}$/).required()
      .messages({ 'string.pattern.base': 'Numéro de téléphone invalide' }),
    birthDate: Joi.date().iso().required(),
    cin: Joi.string().alphanum().min(3).max(50).required(),
    password: Joi.string().min(8).required(),
    verificationCode: Joi.string().length(6).required().messages({ 'string.length': 'Le code de vérification doit comporter 6 chiffres' }),
    city: Joi.string().min(1).max(100).required(),
    cardNumber: Joi.string().required(),
    fieldOfStudy: Joi.string().allow('', null),
    isFirebaseLogin: Joi.boolean().optional(),
    idToken: Joi.string().allow('', null).optional(),

    // Faculté (requise pour étudiant)
    faculte: Joi.object({
      id: Joi.number().required(),
      nom: Joi.string().required(),
      universite: Joi.string().required(),
      ville: Joi.string().required(),
      abbreviation: Joi.string().allow('', null).optional(),
      coords: Joi.array()
        .items(Joi.number())
        .length(2)
        .required()
        .messages({
          'array.length': 'Les coordonnées doivent contenir exactement 2 nombres [longitude, latitude]',
          'number.base': 'Les coordonnées doivent être des nombres'
        })
    }).required(),

    // Préférences étudiant
    preferences: Joi.object({
      budgetMax: Joi.number().min(0).max(10000).default(500),
      distanceMax: Joi.number().min(1).max(50).default(5),
      modeTransport: Joi.string()
        .valid('pieds', 'velo', 'transport', 'voiture')
        .default('transport'),
      typeLogement: Joi.array()
        .items(Joi.string())
        .default(['Studio', 'S+1', 'S+2', 'S+3']),
      chambresMin: Joi.number().min(0).max(10).default(1),
      surfaceMin: Joi.number().min(0).max(500).default(20),
      avecMeuble: Joi.boolean().default(false)
    }).default({
      budgetMax: 500,
      distanceMax: 5,
      modeTransport: 'transport',
      typeLogement: ['Studio', 'S+1', 'S+2', 'S+3'],
      chambresMin: 1,
      surfaceMin: 20,
      avecMeuble: false
    })
  });

  return schema.validate(data, { abortEarly: false, convert: true });
};

/* ✅ Validation Joi pour l'inscription PROPRIETAIRE */
const validateProprietaireRegistration = (data) => {
  const objectIdRegex = /^[0-9a-fA-F]{24}$/;

  const schema = Joi.object({
    firstName: Joi.string().min(1).max(100).required(),
    lastName: Joi.string().min(1).max(100).required(),
    email: Joi.string().email().required(),
    phoneNumber: Joi.string().pattern(/^[0-9+\-\s()]{6,20}$/).required()
      .messages({ 'string.pattern.base': 'Numéro de téléphone invalide' }),
    birthDate: Joi.date().iso().required(),
    cin: Joi.string().alphanum().min(3).max(50).required(),
    password: Joi.string().min(8).required(),
    verificationCode: Joi.string().length(6).required().messages({ 'string.length': 'Le code de vérification doit comporter 6 chiffres' }),
    city: Joi.string().min(1).max(100).required(),
    isFirebaseLogin: Joi.boolean().optional(),
    idToken: Joi.string().allow('', null).optional(),
    homesId: Joi.alternatives().try(
      Joi.array().items(Joi.string().pattern(objectIdRegex)),
      Joi.string().pattern(objectIdRegex),
      Joi.allow(null)
    ).optional()
  });

  return schema.validate(data, { abortEarly: false, convert: true });
};

/* ✅ ROUTE POUR ENVOYER LE CODE DE VÉRIFICATION */
router.post('/send-otp', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, message: 'Email requis' });

    // Générer un code 6 chiffres
    const code = Math.floor(100000 + Math.random() * 900000).toString();

    // Supprimer les anciens codes pour cet email
    await VerificationCode.deleteMany({ email: email.toLowerCase() });

    // Sauvegarder le nouveau code
    const newCode = new VerificationCode({ email: email.toLowerCase(), code });
    await newCode.save();

    // Envoyer l'email
    const mailResult = await sendVerificationEmail(email, code);
    if (!mailResult.success) {
      return res.status(500).json({ success: false, message: 'Erreur lors de l\'envoi de l\'email' });
    }

    return res.status(200).json({ success: true, message: 'Code envoyé !' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

/* ✅ ROUTE D'INSCRIPTION ÉTUDIANT */
router.post('/registration/etudiant', async (req, res) => {
  try {
    console.log("🎯 Route POST /registration/etudiant atteinte");

    // 🔥 VÉRIFICATION HYBRIDE AVEC FIREBASE ADMIN SDK
    if (req.body.isFirebaseLogin && req.body.idToken) {
      if (!admin.apps.length) {
        return res.status(500).json({ success: false, message: 'La configuration Firebase Admin (serviceAccountKey.json) est manquante côté serveur.' });
      }
      try {
        const decodedToken = await admin.auth().verifyIdToken(req.body.idToken);
        if (decodedToken.email.toLowerCase() !== req.body.email.toLowerCase()) {
          return res.status(401).json({ success: false, message: 'Falsification d\'email détectée.' });
        }
        console.log('✅ Jeton d\'inscription Firebase vérifié avec succès');

        // Générer un mot de passe très robuste aléatoire pour satisfaire Joi et MongoDB
        req.body.password = 'Firebase_' + Math.random().toString(36).slice(-10) + 'A1!';
      } catch (err) {
        console.error("❌ Token Firebase invalide:", err);
        return res.status(401).json({ success: false, message: 'Authentification via réseau social rejetée ou expirée.' });
      }
    }

    const { error, value } = validateStudentRegistration(req.body);

    if (error) {
      const details = error.details.map((d) => d.message);
      console.log("❌ Erreur de validation étudiant:", details);
      return res.status(400).json({
        success: false,
        error: "Données invalides pour l'inscription étudiant",
        details: details
      });
    }

    const body = value;

    // ✅ Vérifier le code de vérification
    if (!req.body.isFirebaseLogin) {
      const validCode = await VerificationCode.findOne({ email: body.email.toLowerCase(), code: body.verificationCode });
      if (!validCode) {
        console.log("❌ Code OTP invalide pour:", body.email);
        return res.status(401).json({ success: false, error: "Code de vérification invalide ou expiré" });
      }
      await VerificationCode.deleteOne({ _id: validCode._id });
    }

    // ✅ Vérifier email déjà existant
    const existingUser = await User.findOne({ email: body.email });
    if (existingUser) {
      console.log("❌ Email déjà existant:", body.email);
      return res.status(400).json({
        success: false,
        error: "Un compte avec cet email existe déjà"
      });
    }

    // ✅ Vérifier CIN déjà existant
    const existingCIN = await User.findOne({ cin: body.cin });
    if (existingCIN) {
      console.log("❌ CIN déjà existant:", body.cin);
      return res.status(400).json({
        success: false,
        error: "Un compte avec ce CIN existe déjà"
      });
    }

    // ✅ Vérifier téléphone déjà existant
    const existingPhone = await User.findOne({ phoneNumber: body.phoneNumber });
    if (existingPhone) {
      console.log("❌ Téléphone déjà existant:", body.phoneNumber);
      return res.status(400).json({
        success: false,
        error: "Un compte avec ce numéro de téléphone existe déjà"
      });
    }

    // ✅ Création User avec role 'Etudiant'
    const newUser = new User({
      firstName: body.firstName,
      lastName: body.lastName,
      email: body.email,
      phoneNumber: body.phoneNumber,
      birthDate: new Date(body.birthDate),
      cin: body.cin,
      password: body.password,
      city: body.city,
      role: 'Etudiant',
    });

    // ✅ Hash mot de passe
    const salt = await bcrypt.genSalt(10);
    newUser.password = await bcrypt.hash(newUser.password, salt);
    await newUser.save();
    console.log(`✅ Utilisateur créé avec ID: ${newUser._id}`);

    // ✅ ENREGISTREMENT ETUDIANT
    const newEtudiant = new Etudiant({
      userId: newUser._id,

      // Informations de la faculté
      faculte: {
        id: body.faculte.id,
        nom: body.faculte.nom,
        universite: body.faculte.universite,
        ville: body.faculte.ville,
        coords: body.faculte.coords
      },

      // Préférences
      preferences: {
        budgetMax: body.preferences.budgetMax,
        distanceMax: body.preferences.distanceMax,
        modeTransport: body.preferences.modeTransport,
        typeLogement: body.preferences.typeLogement,
        chambresMin: body.preferences.chambresMin,
      },

      // Champs additionnels
      fieldOfStudy: body.fieldOfStudy || '',
      cardNumber: body.cardNumber,

      // Initialiser les arrays vides
      favoris: [],
      derniereRecherche: null
    });

    await newEtudiant.save();
    console.log(`✅ Étudiant créé avec ID: ${newEtudiant._id}`);

    // ✅ Réponse réussie
    return res.status(201).json({
      success: true,
      message: 'Étudiant inscrit avec succès!',
      userId: newUser._id,
      etudiantId: newEtudiant._id,
      user: {
        id: newUser._id,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        email: newUser.email,
        role: newUser.role,
        city: newUser.city
      },
      etudiant: {
        faculte: newEtudiant.faculte,
        preferences: newEtudiant.preferences,
        fieldOfStudy: newEtudiant.fieldOfStudy
      }
    });

  } catch (err) {
    console.error("❌ ERREUR BACKEND:", err);

    // Gestion des erreurs MongoDB
    if (err.name === 'MongoError' || err.name === 'MongoServerError') {
      if (err.code === 11000) {
        const field = Object.keys(err.keyPattern)[0];
        return res.status(400).json({
          success: false,
          error: `Un compte avec cette ${field} existe déjà`
        });
      }
    }

    // Gestion des erreurs de validation Mongoose
    if (err.name === 'ValidationError') {
      const errors = Object.values(err.errors).map(e => e.message);
      return res.status(400).json({
        success: false,
        error: "Erreur de validation des données",
        details: errors
      });
    }

    return res.status(500).json({
      success: false,
      error: 'Erreur interne du serveur',
      message: err.message
    });
  }
});

/* ✅ ROUTE D'INSCRIPTION PROPRIETAIRE */
router.post('/registration/proprietaire', async (req, res) => {
  try {
    // 🔥 VÉRIFICATION HYBRIDE AVEC FIREBASE ADMIN SDK
    if (req.body.isFirebaseLogin && req.body.idToken) {
      if (!admin.apps.length) {
        return res.status(500).json({ success: false, message: 'La configuration Firebase Admin (serviceAccountKey.json) est manquante côté serveur.' });
      }
      try {
        const decodedToken = await admin.auth().verifyIdToken(req.body.idToken);
        if (decodedToken.email.toLowerCase() !== req.body.email.toLowerCase()) {
          return res.status(401).json({ success: false, message: 'Falsification d\'email détectée.' });
        }
        console.log('✅ Jeton d\'inscription Firebase vérifié avec succès');

        // Générer un mot de passe très robuste aléatoire pour satisfaire Joi et MongoDB
        req.body.password = 'Firebase_' + Math.random().toString(36).slice(-10) + 'A1!';
      } catch (err) {
        console.error("❌ Token Firebase invalide:", err);
        return res.status(401).json({ success: false, message: 'Authentification via réseau social rejetée ou expirée.' });
      }
    }

    const { error, value } = validateProprietaireRegistration(req.body);

    if (error) {
      const details = error.details.map((d) => d.message);
      console.log("❌ Erreur de validation propriétaire:", details);
      return res.status(400).json({
        success: false,
        error: "Données invalides pour l'inscription propriétaire",
        details: details
      });
    }

    const body = value;

    // ✅ Vérifier le code de vérification
    if (!req.body.isFirebaseLogin) {
      const validCode = await VerificationCode.findOne({ email: body.email.toLowerCase(), code: body.verificationCode });
      if (!validCode) {
        console.log("❌ Code OTP invalide pour:", body.email);
        return res.status(401).json({ success: false, error: "Code de vérification invalide ou expiré" });
      }
      await VerificationCode.deleteOne({ _id: validCode._id });
    }

    // ✅ Vérifier email déjà existant
    const existingUser = await User.findOne({ email: body.email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: "Un compte avec cet email existe déjà"
      });
    }

    // ✅ Création User
    const newUser = new User({
      firstName: body.firstName,
      lastName: body.lastName,
      email: body.email,
      phoneNumber: body.phoneNumber,
      birthDate: new Date(body.birthDate),
      cin: body.cin,
      password: body.password,
      city: body.city,
      role: 'Proprietaire',
    });

    // ✅ Hash mot de passe
    const salt = await bcrypt.genSalt(10);
    newUser.password = await bcrypt.hash(newUser.password, salt);
    await newUser.save();

    // ✅ ENREGISTREMENT PROPRIETAIRE
    const newProprietaire = new Proprietaire({
      userId: newUser._id
    });

    await newProprietaire.save();

    return res.status(201).json({
      success: true,
      message: 'Propriétaire inscrit avec succès!',
      userId: newUser._id,
      proprietaireId: newProprietaire._id
    });

  } catch (err) {
    console.error("❌ ERREUR BACKEND:", err);
    return res.status(500).json({
      success: false,
      error: 'Erreur interne du serveur'
    });
  }
});

/* ✅ ROUTE POUR RÉCUPÉRER LA LISTE DES FACULTÉS */
router.get('/facultes', async (req, res) => {
  try {
    console.log("📡 Requête GET /facultes reçue");

    // Liste des facultés (vous pouvez remplacer par une base de données)
    const facultes = [
      {
        id: 1,
        value: 1,
        label: 'Faculté de Médecine de Tunis - Université de Tunis El Manar (Tunis)',
        nom: 'Faculté de Médecine de Tunis',
        universite: 'Université de Tunis El Manar',
        ville: 'Tunis',
        coords: [10.1815, 36.8009]
      },
      {
        id: 2,
        value: 2,
        label: 'Faculté de Médecine Dentaire de Tunis - Université de Tunis El Manar (Tunis)',
        nom: 'Faculté de Médecine Dentaire de Tunis',
        universite: 'Université de Tunis El Manar',
        ville: 'Tunis',
        coords: [10.1778, 36.8022]
      },
      {
        id: 3,
        value: 3,
        label: 'Faculté de Pharmacie de Tunis - Université de Tunis El Manar (Tunis)',
        nom: 'Faculté de Pharmacie de Tunis',
        universite: 'Université de Tunis El Manar',
        ville: 'Tunis',
        coords: [10.1756, 36.7998]
      },
      {
        id: 4,
        value: 4,
        label: 'Faculté des Sciences de Tunis - Université de Tunis El Manar (Tunis)',
        nom: 'Faculté des Sciences de Tunis',
        universite: 'Université de Tunis El Manar',
        ville: 'Tunis',
        coords: [10.1734, 36.8031]
      },
      {
        id: 5,
        value: 5,
        label: 'Institut Supérieur de Biotechnologie de Monastir - Université de Tunis El Manar (Monastir)',
        nom: 'Institut Supérieur de Biotechnologie de Monastir',
        universite: 'Université de Tunis El Manar',
        ville: 'Monastir',
        coords: [10.8312, 35.7770]
      },
      {
        id: 6,
        value: 6,
        label: 'Faculté des Sciences Economiques et de Gestion de Nabeul - Université de Carthage (Nabeul)',
        nom: 'Faculté des Sciences Economiques et de Gestion de Nabeul',
        universite: 'Université de Carthage',
        ville: 'Nabeul',
        coords: [10.7333, 36.4561]
      },
      {
        id: 7,
        value: 7,
        label: 'Faculté des Sciences Juridiques, Politiques et Sociales de Tunis - Université de Carthage (Tunis)',
        nom: 'Faculté des Sciences Juridiques, Politiques et Sociales de Tunis',
        universite: 'Université de Carthage',
        ville: 'Tunis',
        coords: [10.1643, 36.8065]
      },
      {
        id: 8,
        value: 8,
        label: 'Ecole Polytechnique de Tunisie - Université de Carthage (La Marsa)',
        nom: 'Ecole Polytechnique de Tunisie',
        universite: 'Université de Carthage',
        ville: 'La Marsa',
        coords: [10.3227, 36.8776]
      },
      {
        id: 9,
        value: 9,
        label: 'Faculté des Lettres, des Arts et des Humanités - Université de La Manouba (La Manouba)',
        nom: 'Faculté des Lettres, des Arts et des Humanités',
        universite: 'Université de La Manouba',
        ville: 'La Manouba',
        coords: [10.0956, 36.8074]
      },
      {
        id: 10,
        value: 10,
        label: 'Ecole Nationale des Sciences de l\'Informatique - Université de La Manouba (La Manouba)',
        nom: 'Ecole Nationale des Sciences de l\'Informatique',
        universite: 'Université de La Manouba',
        ville: 'La Manouba',
        coords: [10.0967, 36.8062]
      }
    ];

    console.log(`📊 Retourne ${facultes.length} facultés`);

    return res.status(200).json({
      success: true,
      facultes: facultes
    });

  } catch (err) {
    console.error("❌ Erreur lors de la récupération des facultés:", err);
    return res.status(500).json({
      success: false,
      error: 'Erreur lors de la récupération des facultés'
    });
  }
});

export default router;
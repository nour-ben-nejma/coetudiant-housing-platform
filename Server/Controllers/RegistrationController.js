import express from 'express';
import User from '../Models/User.js';
import Etudiant from '../Models/Etudiant.js';
import Proprietaire from '../Models/Proprietaire.js';
import bcrypt from 'bcryptjs';
import Joi from 'joi';

const router = express.Router();

/* ✅ Validation Joi améliorée */
const validateUserRequest = (data) => {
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
    city: Joi.string().min(1).max(100).required(),
    role: Joi.string().valid('Etudiant', 'Proprietaire').required(),

    university: Joi.string().allow('', null),
    fieldOfStudy: Joi.string().allow('', null),
    
    // ✅ accepter les deux
  tempsMaxTrajet: Joi.number().min(0).max(1000).optional(),
  modeTransport: Joi.string().valid('driving', 'transit', 'walking').optional(),

    preferences: Joi.object({
      tempsMaxTrajet: Joi.number().min(0).max(1000).default(30),
      modeTransport: Joi.string().valid('driving', 'transit', 'walking').default('walking'),
    }).optional(),

    homesId: Joi.alternatives().try(
      Joi.array().items(Joi.string().pattern(objectIdRegex)),
      Joi.string().pattern(objectIdRegex),
      Joi.allow(null)
    ).optional()
  });

  return schema.validate(data, { abortEarly: false, convert: true });
};


/* ✅ ROUTE D’INSCRIPTION */
router.post('/Registration', async (req, res) => {
  try {
    console.log("📌 Données reçues :", req.body);

    const { error, value } = validateUserRequest(req.body);

    if (error) {
      const details = error.details.map((d) => d.message);
      return res.status(400).json({ success: false, error: details.join('; ') });
    }

    const body = value;

    // ✅ Vérifier email déjà existant
    const existingUser = await User.findOne({ email: body.email });
    if (existingUser) {
      return res.status(400).json({ success: false, error: "Email already exists" });
    }

    // ✅ Création User
    const newUser = new User({
      firstName: body.firstName,
      lastName: body.lastName,
      email: body.email,
      phoneNumber: body.phoneNumber,
      birthDate: body.birthDate,
      cin: body.cin,
      password: body.password,
      city: body.city,
      role: body.role,
    });

    // ✅ Hash mot de passe
    const salt = await bcrypt.genSalt(10);
    newUser.password = await bcrypt.hash(newUser.password, salt);
    await newUser.save();

    // ✅ ENREGISTREMENT ETUDIANT
    if (body.role === 'Etudiant') {
      const newEtudiant = new Etudiant({
        userId: newUser._id,
        university: body.university || '',
        fieldOfStudy: body.fieldOfStudy || '',
        preferences: body.preferences || {
          tempsMaxTrajet: 30,
          modeTransport: 'walking'
        },
      });
      await newEtudiant.save();
    }

    // ✅ ENREGISTREMENT PROPRIETAIRE
    if (body.role === 'Proprietaire') {
      const homes = body.homesId
        ? (Array.isArray(body.homesId) ? body.homesId : [body.homesId])
        : [];

      const newProprietaire = new Proprietaire({
        userId: newUser._id
      });

      await newProprietaire.save();
    }

    return res.status(201).json({
      success: true,
      message: 'User registered successfully!',
      userId: newUser._id,
    });

  } catch (err) {
    console.error("❌ ERREUR BACKEND:", err);
    return res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

export default router;

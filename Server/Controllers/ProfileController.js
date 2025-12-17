import express from 'express';
import User from '../Models/User.js';
import Etudiant from '../Models/Etudiant.js';
import Proprietaire from '../Models/Proprietaire.js';
import bcrypt from 'bcryptjs';
import authMiddleware from '../Middleware/auth.js';

const router = express.Router();

export const getProfile = async (req, res) => {
    try {
        const userId = req.user.userId;
        const user = await User.findById(userId).select('-password');

        if (!user) {
            return res.status(404).json({ success: false, message: 'Utilisateur non trouvé' });
        }

        // Récupération des données spécifiques au rôle
        let roleData = null;

        if (user.role === 'Etudiant') {
            roleData = await Etudiant.findOne({ userId });
        } else if (user.role === 'Proprietaire') {
            roleData = await Proprietaire.findOne({ userId });
        }
        // Tu pourras ajouter d'autres rôles plus tard

        res.json({
            success: true,
            user,
            roleData  
        });

    } catch (error) {
        console.error('Erreur getProfile:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur' });
    }
};
export const updateProfile = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { firstName, lastName, phoneNumber, city, password, ...otherData } = req.body;

        // 1. Mise à jour User
        const userUpdates = {};
        if (firstName) userUpdates.firstName = firstName;
        if (lastName) userUpdates.lastName = lastName;
        if (phoneNumber) userUpdates.phoneNumber = phoneNumber;
        if (city) userUpdates.city = city;

        if (password && password.trim() !== '') {
            const salt = await bcrypt.genSalt(10);
            userUpdates.password = await bcrypt.hash(password, salt);
        }

        const updatedUser = await User.findByIdAndUpdate(userId, userUpdates, { new: true }).select('-password');

        // 2. Mise à jour spécifique au rôle
        let updatedRoleData = null;
        if (updatedUser.role === 'Etudiant') {
            // Pour l'étudiant, on peut mettre à jour faculte, preferences, etc.
            // On s'attend à ce que 'otherData' contienne 'faculte', 'preferences', 'fieldOfStudy'
            const etudiantUpdates = {};
            if (otherData.faculte) etudiantUpdates.faculte = otherData.faculte;
            if (otherData.preferences) etudiantUpdates.preferences = otherData.preferences;
            if (otherData.fieldOfStudy !== undefined) etudiantUpdates.fieldOfStudy = otherData.fieldOfStudy;

            updatedRoleData = await Etudiant.findOneAndUpdate(
                { userId },
                { $set: etudiantUpdates },
                { new: true }
            );
        }
        // Ajouter logique Proprietaire si besoin

        res.json({
            success: true,
            message: 'Profil mis à jour avec succès',
            user: updatedUser,
            roleData: updatedRoleData
        });

    } catch (error) {
        console.error('Erreur updateProfile:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur' });
    }
};

router.get('/', authMiddleware, getProfile);
router.put('/', authMiddleware, updateProfile);

export default router;

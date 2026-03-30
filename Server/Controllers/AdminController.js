import User from '../Models/User.js';
import Etudiant from '../Models/Etudiant.js';
import Proprietaire from '../Models/Proprietaire.js';
import { sendAccountStatusEmail } from '../services/EmailService.js';

export const getPendingUsers = async (req, res) => {
    try {
        const pendingUsers = await User.find({ status: 'pending', role: { $ne: 'Admin' } })
            .select('-password')
            .lean();

        // Pour chaque utilisateur, on peut vouloir récupérer des infos supplémentaires si besoin
        // Mais pour la liste d'attente, les infos user de base suffisent généralement

        res.status(200).json({
            success: true,
            count: pendingUsers.length,
            users: pendingUsers
        });
    } catch (error) {
        console.error("❌ Erreur lors de la récupération des utilisateurs en attente:", error);
        res.status(500).json({
            success: false,
            error: "Erreur serveur lors de la récupération des utilisateurs"
        });
    }
};

export const updateUserStatus = async (req, res) => {
    try {
        const { userId } = req.params;
        const { status } = req.body; // 'approved' ou 'rejected'

        if (!['approved', 'rejected'].includes(status)) {
            return res.status(400).json({
                success: false,
                error: "Statut invalide. Utilisez 'approved' ou 'rejected'."
            });
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                error: "Utilisateur non trouvé"
            });
        }

        user.status = status;
        await user.save();

        // Envoyer l'email
        await sendAccountStatusEmail(user.email, status);

        res.status(200).json({
            success: true,
            message: `Utilisateur ${status} avec succès`,
            user: {
                id: user._id,
                email: user.email,
                status: user.status
            }
        });

    } catch (error) {
        console.error("❌ Erreur lors de la mise à jour du statut:", error);
        res.status(500).json({
            success: false,
            error: "Erreur serveur lors de la mise à jour du statut"
        });
    }
};

import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const transporter = nodemailer.createTransport({
    service: 'gmail', // Ou autre service configuré dans .env
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

export const sendAccountStatusEmail = async (email, status) => {
    try {
        let subject = '';
        let text = '';

        if (status === 'approved') {
            subject = 'Compte Approuvé - CoEtudiant';
            text = 'Félicitations ! Votre compte CoEtudiant a été approuvé. Vous pouvez maintenant vous connecter.';
        } else if (status === 'rejected') {
            subject = 'Compte Refusé - CoEtudiant';
            text = 'Désolé, votre demande d\'inscription sur CoEtudiant a été refusée par un administrateur.';
        } else {
            return; // Pas d'email pour les autres statuts pour l'instant
        }

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: email,
            subject: subject,
            text: text
        };

        await transporter.sendMail(mailOptions);
        console.log(`📧 Email envoyé à ${email} pour le statut: ${status}`);
    } catch (error) {
        console.error("❌ Erreur lors de l'envoi de l'email:", error);
        // On ne bloque pas le flux si l'email échoue, mais on log l'erreur
    }
};

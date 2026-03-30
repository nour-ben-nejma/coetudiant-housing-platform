import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

/**
 * Sends a verification email with an OTP code.
 * @param {string} to - Recipient email address.
 * @param {string} code - The 6-digit OTP code.
 */
export const sendVerificationEmail = async (to, code) => {
    const mailOptions = {
        from: `"CoÉtudiant" <${process.env.EMAIL_USER}>`,
        to: to,
        subject: 'Votre code de vérification CoÉtudiant',
        html: `
            <div style="font-family: sans-serif; max-width: 500px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 20px;">
                <h2 style="color: #2F4F4F; text-align: center;">Bienvenue sur CoÉtudiant !</h2>
                <p style="font-size: 16px; color: #555;">Merci de vous inscrire. Pour valider votre adresse email, veuillez utiliser le code de vérification suivant :</p>
                <div style="text-align: center; margin: 30px 0;">
                    <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #D4AF37; background: #f9f9f9; padding: 10px 20px; border-radius: 10px; border: 1px dashed #D4AF37;">
                        ${code}
                    </span>
                </div>
                <p style="font-size: 12px; color: #999; text-align: center;">Ce code est valable pendant 10 minutes. Si vous n'êtes pas à l'origine de cette demande, vous pouvez ignorer cet email.</p>
                <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
                <p style="font-size: 10px; color: #bbb; text-align: center;">© ${new Date().getFullYear()} CoÉtudiant. Tous droits réservés.</p>
            </div>
        `
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        console.log('✅ Email envoyé: ' + info.response);
        return { success: true, info };
    } catch (error) {
        console.error('❌ Erreur d\'envoi d\'email:', error);
        return { success: false, error };
    }
};

/**
 * Sends a password reset email with an OTP code.
 * @param {string} to - Recipient email address.
 * @param {string} code - The 6-digit OTP code for reset.
 */
export const sendPasswordResetEmail = async (to, code) => {
    const mailOptions = {
        from: `"CoÉtudiant" <${process.env.EMAIL_USER}>`,
        to: to,
        subject: 'Réinitialisation de votre mot de passe CoÉtudiant',
        html: `
            <div style="font-family: sans-serif; max-width: 500px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 20px;">
                <h2 style="color: #2F4F4F; text-align: center;">Réinitialisation du mot de passe</h2>
                <p style="font-size: 16px; color: #555;">Vous avez demandé à réinitialiser votre mot de passe. Voici votre code :</p>
                <div style="text-align: center; margin: 30px 0;">
                    <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #D4AF37; background: #f9f9f9; padding: 10px 20px; border-radius: 10px; border: 1px dashed #D4AF37;">
                        ${code}
                    </span>
                </div>
                <p style="font-size: 12px; color: #999; text-align: center;">Ce code est valable pendant 15 minutes. Si vous n'êtes pas à l'origine de cette demande, vous pouvez ignorer cet email en toute sécurité.</p>
                <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
                <p style="font-size: 10px; color: #bbb; text-align: center;">© ${new Date().getFullYear()} CoÉtudiant. Tous droits réservés.</p>
            </div>
        `
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        console.log('✅ Email de réinitialisation envoyé: ' + info.response);
        return { success: true, info };
    } catch (error) {
        console.error('❌ Erreur d\'envoi d\'email de réinitialisation:', error);
        return { success: false, error };
    }
};


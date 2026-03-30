import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../.env') });

async function testConnection() {
    console.log('--- Email Connection Test ---');
    console.log(`Connecting as: ${process.env.EMAIL_USER}`);

    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    });

    try {
        console.log('Testing connection to SMTP server...');
        await transporter.verify();
        console.log('✅ Connection success! Your credentials are correct.');

        // Optionally send a test email
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: process.env.EMAIL_USER,
            subject: 'Test Connection CoEtudiant',
            text: 'Ceci est un email de test pour vérifier la configuration SMTP.'
        };

        console.log('Sending test email to yourself...');
        const info = await transporter.sendMail(mailOptions);
        console.log('✅ Email sent: ' + info.response);

    } catch (error) {
        console.error('❌ Connection failed!');
        console.error(error);
        console.log('\n--- Recommendation ---');
        console.log('If you are using Gmail, make sure you:');
        console.log('1. Have 2-Step Verification enabled.');
        console.log('2. Are using an "App Password", NOT your regular account password.');
        console.log('3. Your .env file is updated with the 16-character App Password.');
    }
}

testConnection();

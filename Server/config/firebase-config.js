import admin from 'firebase-admin';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

try {
    // 🔥 ICI: C'est l'espace où vous devez mettre l'information importante !
    // 1. Allez sur la console Firebase > Paramètres du projet > Comptes de service.
    // 2. Cliquez sur "Générer une nouvelle clé privée".
    // 3. Renommez le fichier téléchargé en "serviceAccountKey.json".
    // 4. Glissez ce fichier exactement dans le dossier "Server/config/" (à côté de ce fichier).

    const serviceAccount = path.join(__dirname, 'serviceAccountKey.json');

    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
    });
    console.log('✅ Firebase Admin SDK initialisé avec succès');
} catch (error) {
    console.error('⚠️ Firebase Admin SDK non initialisé. Avez-vous ajouté serviceAccountKey.json dans Server/config/ ?', error.message);
}

export default admin;

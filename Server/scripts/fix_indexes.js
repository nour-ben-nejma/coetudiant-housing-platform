
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Home from '../Models/Home.js';

dotenv.config();

const MONGO_URI = process.env.DB || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/coetudiant';

const fixIndexes = async () => {
    try {
        console.log('🔌 Connexion à MongoDB...');
        await mongoose.connect(MONGO_URI);
        console.log('✅ Connecté.');

        console.log('🔍 Listing des index actuels...');
        const indexes = await Home.collection.indexes();
        console.log(JSON.stringify(indexes, null, 2));

        console.log('🧹 Nettoyage des index 2dsphere...');

        // On parcourt les index pour trouver ceux qui sont de type 2dsphere
        // Note: indexes est un tableau d'objets.
        for (const index of indexes) {
            // index.key contient les champs. ex: { localisation: '2dsphere' }
            const keys = Object.keys(index.key);
            const is2dSphere = keys.some(k => index.key[k] === '2dsphere');

            if (is2dSphere && index.name !== '_id_') {
                console.log(`🗑 Suppression de l'index: ${index.name}`);
                try {
                    await Home.collection.dropIndex(index.name);
                    console.log(`✅ Index ${index.name} supprimé.`);
                } catch (e) {
                    console.error(`⚠️ Erreur suppression ${index.name}:`, e.message);
                }
            }
        }

        console.log('🛠 Création de l\'index correct...');
        await Home.collection.createIndex({ localisation: "2dsphere" });
        console.log('✅ Nouvel index "localisation_2dsphere" créé.');

        const newIndexes = await Home.collection.indexes();
        console.log('📋 État final des index:', newIndexes.map(i => i.name));

        process.exit(0);
    } catch (error) {
        console.error('❌ Erreur:', error);
        process.exit(1);
    }
};

fixIndexes();

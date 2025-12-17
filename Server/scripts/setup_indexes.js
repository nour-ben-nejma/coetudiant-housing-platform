
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Home from '../Models/Home.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/coetudiant';

const setupIndexes = async () => {
    try {
        console.log('🔌 Connexion à MongoDB...');
        await mongoose.connect(MONGO_URI);
        console.log('✅ Connecté.');

        console.log('🔍 Vérification des index sur la collection Homes...');

        // Lister les index actuels
        const indexes = await Home.collection.indexes();
        console.log('📋 Index existants:', indexes);

        // Création de l'index 2dsphere
        console.log('🛠 Création/Vérification de l\'index 2dsphere sur "localisation"...');
        await Home.collection.createIndex({ localisation: "2dsphere" });

        console.log('✅ Index 2dsphere assuré.');

        process.exit(0);
    } catch (error) {
        console.error('❌ Erreur:', error);
        process.exit(1);
    }
};

setupIndexes();

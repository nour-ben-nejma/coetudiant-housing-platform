import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from '../Models/User.js';

dotenv.config();

const createAdmin = async () => {
    try {
        await mongoose.connect(process.env.DB, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('✅ MongoDB connected');

        const adminEmail = 'admin@coetudiant.com';
        const adminPassword = 'adminpassword123'; // Changez-le après la connexion !

        const existingAdmin = await User.findOne({ email: adminEmail });
        if (existingAdmin) {
            console.log('⚠️ Un admin existe déjà avec cet email.');
            process.exit(0);
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(adminPassword, salt);

        const newAdmin = new User({
            firstName: 'Admin',
            lastName: 'System',
            email: adminEmail,
            password: hashedPassword,
            role: 'Admin',
            status: 'approved',
            phoneNumber: '00000000',
            city: 'Tunis'
        });

        await newAdmin.save();
        console.log('🎉 Admin créé avec succès !');
        console.log(`📧 Email: ${adminEmail}`);
        console.log(`🔑 Password: ${adminPassword}`);

        process.exit(0);
    } catch (error) {
        console.error('❌ Erreur:', error);
        process.exit(1);
    }
};

createAdmin();

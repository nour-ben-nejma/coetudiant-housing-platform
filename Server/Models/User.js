import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const UserSchema = new mongoose.Schema({
    firstName: String,
    lastName: String,
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phoneNumber: String,
    city: String,
    role: { type: String, enum: ['Proprietaire', 'Etudiant', 'Admin'], required: true },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
});

// Comparer mot de passe
UserSchema.methods.isPasswordValid = async function (password) {
    return await bcrypt.compare(password, this.password);
};

const User = mongoose.model('User', UserSchema);
export default User;

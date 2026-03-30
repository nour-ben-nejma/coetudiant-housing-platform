import mongoose from 'mongoose';

const verificationCodeSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        lowercase: true,
        trim: true
    },
    code: {
        type: String,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now,
        expires: 600 // 10 minutes (600 seconds)
    }
});

// TTL Index for automatic deletion
verificationCodeSchema.index({ createdAt: 1 }, { expireAfterSeconds: 600 });

const VerificationCode = mongoose.model('VerificationCode', verificationCodeSchema);

export default VerificationCode;

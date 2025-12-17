import mongoose from 'mongoose';

const VisitRequestSchema = new mongoose.Schema({
    studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    ownerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    homeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Home',
        required: true
    },
    requestedDate: {
        type: Date,
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'accepted', 'refused', 'cancelled'],
        default: 'pending'
    },
    studentMessage: {
        type: String,
        default: ''
    },
    ownerResponse: {
        type: String,
        default: ''
    }
}, {
    timestamps: true
});

// Index for faster queries
VisitRequestSchema.index({ studentId: 1, status: 1 });
VisitRequestSchema.index({ ownerId: 1, status: 1 });
VisitRequestSchema.index({ homeId: 1 });

const VisitRequest = mongoose.model('VisitRequest', VisitRequestSchema);
export default VisitRequest;

import mongoose from 'mongoose';

const ProprietaireSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    homesId: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Home',
        default: []
    }]
});

const Proprietaire = mongoose.model('Proprietaire', ProprietaireSchema);
export default Proprietaire;

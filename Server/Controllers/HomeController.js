import Home from '../Models/Home.js'; 
import mongoose from 'mongoose';

const sendError = (res, message, statusCode = 500) => {
    console.error(message);
    res.status(statusCode).json({ success: false, error: message });
};

export const createHome = async (req, res) => {
    try {
        const newHome = new Home(req.body);

        const savedHome = await newHome.save();

        // Respond with the created document and 201 Created status
        res.status(201).json({
            success: true,
            data: savedHome,
            message: "Annonce immobilière créée avec succès."
        });
    } catch (err) {
        if (err.name === 'ValidationError') {
            sendError(res, err.message, 400);
        } else {
            sendError(res, "Erreur lors de la création de l'annonce: " + err.message);
        }
    }
};

export const getAllHomes = async (req, res) => {
    try {
        const homes = await Home.find()
            .populate('proprietaireId', 'nom prenom email')
            .sort({ dateCreation: -1 }); 

        res.status(200).json({
            success: true,
            count: homes.length,
            data: homes
        });
    } catch (err) {
        sendError(res, "Erreur lors de la récupération des annonces: " + err.message);
    }
};
export const getHomeById = async (req, res) => {
    try {
        const homeId = req.params.id;

        // Validate the ID format early
        if (!mongoose.Types.ObjectId.isValid(homeId)) {
            return sendError(res, `ID '${homeId}' invalide.`, 400);
        }

        // Find the document by its ID
        const home = await Home.findById(homeId)
            .populate('proprietaireId', 'nom prenom email'); // Populate owner info

        if (!home) {
            // If the document is not found
            return sendError(res, `Annonce avec l'ID ${homeId} non trouvée.`, 404);
        }

        // Respond with the single document
        res.status(200).json({
            success: true,
            data: home
        });
    } catch (err) {
        sendError(res, "Erreur lors de la récupération de l'annonce: " + err.message);
    }
};

export const updateHome = async (req, res) => {
    try {
        const homeId = req.params.id;

        if (!mongoose.Types.ObjectId.isValid(homeId)) {
            return sendError(res, `ID '${homeId}' invalide.`, 400);
        }

       const updatedHome = await Home.findByIdAndUpdate(
            homeId,
            req.body,
            { new: true, runValidators: true }
        );

        if (!updatedHome) {
            return sendError(res, `Annonce avec l'ID ${homeId} non trouvée.`, 404);
        }

        res.status(200).json({
            success: true,
            data: updatedHome,
            message: "Annonce mise à jour avec succès."
        });
    } catch (err) {
        if (err.name === 'ValidationError') {
            sendError(res, err.message, 400);
        } else {
            sendError(res, "Erreur lors de la mise à jour de l'annonce: " + err.message);
        }
    }
};
export const deleteHome = async (req, res) => {
    try {
        const homeId = req.params.id;

        if (!mongoose.Types.ObjectId.isValid(homeId)) {
            return sendError(res, `ID '${homeId}' invalide.`, 400);
        }

        // Find and remove the document
        const deletedHome = await Home.findByIdAndDelete(homeId);

        if (!deletedHome) {
            return sendError(res, `Annonce avec l'ID ${homeId} non trouvée.`, 404);
        }
res.status(200).json({
            success: true,
            data: deletedHome,
            message: "Annonce supprimée avec succès."
        });
    } catch (err) {
        sendError(res, "Erreur lors de la suppression de l'annonce: " + err.message);
    }
};

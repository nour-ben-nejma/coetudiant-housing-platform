import express from 'express';
import VisitRequest from '../Models/VisitRequest.js';
import Home from '../Models/Home.js';
import User from '../Models/User.js';
import Notification from '../Models/Notification.js';
import authMiddleware from '../Middleware/auth.js';

const router = express.Router();

// Student creates a visit request
export const createVisitRequest = async (req, res) => {
    try {
        const studentId = req.user.userId;
        const { homeId, requestedDate, studentMessage } = req.body;

        // Verify home exists
        const home = await Home.findById(homeId).populate('proprietaireId');
        if (!home) {
            return res.status(404).json({ success: false, message: 'Logement non trouvé' });
        }

        // Validate that the requested date is not in the past
        const requestedDateTime = new Date(requestedDate);
        const now = new Date();

        if (requestedDateTime <= now) {
            return res.status(400).json({
                success: false,
                message: 'La date de visite doit être dans le futur'
            });
        }

        // Check if student already has a pending request for this home
        const existingRequest = await VisitRequest.findOne({
            studentId,
            homeId,
            status: 'pending'
        });

        if (existingRequest) {
            return res.status(400).json({
                success: false,
                message: 'Vous avez déjà une demande en attente pour ce logement'
            });
        }

        // Create visit request
        const visitRequest = new VisitRequest({
            studentId,
            ownerId: home.proprietaireId._id,
            homeId,
            requestedDate: new Date(requestedDate),
            studentMessage: studentMessage || ''
        });

        await visitRequest.save();

        // Create notification for owner
        try {
            const student = await User.findById(studentId).select('firstName lastName');
            const studentName = student ? `${student.firstName} ${student.lastName}` : 'Un étudiant';

            const notification = new Notification({
                recipientId: home.proprietaireId._id,
                senderId: studentId,
                type: 'visit_request',
                entityId: visitRequest._id,
                message: `${studentName} souhaite visiter votre logement`
            });
            await notification.save();
        } catch (notifError) {
            console.error('Erreur création notification:', notifError);
            // Non-blocking error
        }

        res.json({
            success: true,
            message: 'Demande de visite envoyée',
            data: visitRequest
        });

    } catch (error) {
        console.error('Erreur createVisitRequest:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur' });
    }
};

// Get all visit requests for student
export const getStudentVisits = async (req, res) => {
    try {
        const studentId = req.user.userId;

        const visits = await VisitRequest.find({ studentId })
            .populate('homeId')
            .populate('ownerId', 'firstName lastName email')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: visits.length,
            data: visits
        });

    } catch (error) {
        console.error('Erreur getStudentVisits:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur' });
    }
};

// Get all visit requests for owner
export const getOwnerVisits = async (req, res) => {
    try {
        const ownerId = req.user.userId;

        const visits = await VisitRequest.find({ ownerId })
            .populate('homeId')
            .populate('studentId', 'firstName lastName email')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: visits.length,
            data: visits
        });

    } catch (error) {
        console.error('Erreur getOwnerVisits:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur' });
    }
};

// Owner accepts visit request
export const acceptVisit = async (req, res) => {
    try {
        const ownerId = req.user.userId;
        const { id } = req.params;
        const { ownerResponse } = req.body;

        const visit = await VisitRequest.findOne({ _id: id, ownerId });
        if (!visit) {
            return res.status(404).json({ success: false, message: 'Demande non trouvée' });
        }

        if (visit.status !== 'pending') {
            return res.status(400).json({
                success: false,
                message: 'Cette demande a déjà été traitée'
            });
        }

        visit.status = 'accepted';
        visit.ownerResponse = ownerResponse || '';
        await visit.save();

        res.json({
            success: true,
            message: 'Demande acceptée',
            data: visit
        });

    } catch (error) {
        console.error('Erreur acceptVisit:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur' });
    }
};

// Owner refuses visit request
export const refuseVisit = async (req, res) => {
    try {
        const ownerId = req.user.userId;
        const { id } = req.params;
        const { ownerResponse } = req.body;

        const visit = await VisitRequest.findOne({ _id: id, ownerId });
        if (!visit) {
            return res.status(404).json({ success: false, message: 'Demande non trouvée' });
        }

        if (visit.status !== 'pending') {
            return res.status(400).json({
                success: false,
                message: 'Cette demande a déjà été traitée'
            });
        }

        visit.status = 'refused';
        visit.ownerResponse = ownerResponse || '';
        await visit.save();

        res.json({
            success: true,
            message: 'Demande refusée',
            data: visit
        });

    } catch (error) {
        console.error('Erreur refuseVisit:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur' });
    }
};

// Student cancels visit request
export const cancelVisit = async (req, res) => {
    try {
        const studentId = req.user.userId;
        const { id } = req.params;

        const visit = await VisitRequest.findOne({ _id: id, studentId });
        if (!visit) {
            return res.status(404).json({ success: false, message: 'Demande non trouvée' });
        }

        if (visit.status !== 'pending') {
            return res.status(400).json({
                success: false,
                message: 'Vous ne pouvez annuler que les demandes en attente'
            });
        }

        visit.status = 'cancelled';
        await visit.save();

        res.json({
            success: true,
            message: 'Demande annulée',
            data: visit
        });

    } catch (error) {
        console.error('Erreur cancelVisit:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur' });
    }
};

// Routes
router.post('/request', authMiddleware, createVisitRequest);
router.get('/student', authMiddleware, getStudentVisits);
router.get('/owner', authMiddleware, getOwnerVisits);
router.put('/accept/:id', authMiddleware, acceptVisit);
router.put('/refuse/:id', authMiddleware, refuseVisit);
router.delete('/cancel/:id', authMiddleware, cancelVisit);

export default router;

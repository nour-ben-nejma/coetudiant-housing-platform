import Notification from '../Models/Notification.js';

// Get notifications for a user
export const getNotifications = async (req, res) => {
    try {
        const userId = req.user.userId;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const notifications = await Notification.find({ recipientId: userId })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .populate('senderId', 'firstName lastName')
            .lean();

        const total = await Notification.countDocuments({ recipientId: userId });
        const unreadCount = await Notification.countDocuments({ recipientId: userId, isRead: false });

        res.json({
            success: true,
            data: notifications,
            meta: {
                current_page: page,
                total_pages: Math.ceil(total / limit),
                total_count: total,
                unread_count: unreadCount
            }
        });

    } catch (error) {
        console.error('Erreur getNotifications:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur' });
    }
};

// Mark notification as read
export const markAsRead = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { id } = req.params;

        // If id is 'all', mark all as read
        if (id === 'all') {
            await Notification.updateMany(
                { recipientId: userId, isRead: false },
                { $set: { isRead: true } }
            );
            return res.json({ success: true, message: 'Toutes les notifications marquées comme lues' });
        }

        // Mark single notification
        const notification = await Notification.findOneAndUpdate(
            { _id: id, recipientId: userId },
            { $set: { isRead: true } },
            { new: true }
        );

        if (!notification) {
            return res.status(404).json({ success: false, message: 'Notification non trouvée' });
        }

        res.json({ success: true, message: 'Notification marquée comme lue', data: notification });

    } catch (error) {
        console.error('Erreur markAsRead:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur' });
    }
};

// Get unread count specifically (lighter query)
export const getUnreadCount = async (req, res) => {
    try {
        const userId = req.user.userId;
        const count = await Notification.countDocuments({ recipientId: userId, isRead: false });
        res.json({ success: true, count });
    } catch (error) {
        console.error('Erreur getUnreadCount:', error);
        res.status(500).json({ success: false, message: 'Erreur serveur' });
    }
};

export default {
    getNotifications,
    markAsRead,
    getUnreadCount
};

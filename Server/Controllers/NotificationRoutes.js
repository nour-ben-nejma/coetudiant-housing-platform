import express from 'express';
import { getNotifications, markAsRead, getUnreadCount } from '../Controllers/NotificationController.js';
import authMiddleware from '../Middleware/auth.js';

const router = express.Router();

router.get('/', authMiddleware, getNotifications);
router.get('/unread-count', authMiddleware, getUnreadCount);
router.put('/:id/read', authMiddleware, markAsRead);

export default router;

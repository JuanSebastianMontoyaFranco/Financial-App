import { Router } from 'express';
import { authenticate } from '../middlewares/authenticate';
import {
  getNotifications,
  getUnreadCount,
  readAllNotifications,
  readNotification
} from '../controllers/notificationController';

const router = Router();

router.use(authenticate);
router.get('/list', getNotifications);
router.get('/unread-count', getUnreadCount);
router.put('/read-all', readAllNotifications);
router.put('/read/:id', readNotification);

export default router;

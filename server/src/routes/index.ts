import { Router } from 'express';
import authRoutes from './auth.routes';
import activityRoutes from './activity.routes';
import userRoutes from './user.routes';
import notificationRoutes from './notification.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/notifications', notificationRoutes);
router.use('/activity-logs', activityRoutes);

export default router;

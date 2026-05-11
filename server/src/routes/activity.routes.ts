import { Router } from 'express';
import { authenticate } from '../middlewares/authenticate';
import { getActivityLogs } from '../controllers/activityController';

const router = Router();

router.use(authenticate);
router.get('/list', getActivityLogs);

export default router;

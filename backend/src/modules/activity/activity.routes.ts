import { Router } from 'express';
import { ActivityController } from './activity.controller';
import { authenticate } from '../../middlewares/auth';

const router = Router();
router.use(authenticate);

router.get('/boards/:boardId/activity', ActivityController.getByBoard);

export default router;

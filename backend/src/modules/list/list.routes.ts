import { Router } from 'express';
import { ListController } from './list.controller';
import { validate } from '../../middlewares/validate';
import { authenticate } from '../../middlewares/auth';
import { createListSchema, updateListSchema } from './list.schema';

const router = Router();
router.use(authenticate);

// Board-scoped routes
router.post('/boards/:boardId/lists', validate(createListSchema), ListController.create);
router.get('/boards/:boardId/lists', ListController.getByBoard);

// List-scoped routes
router.put('/lists/:id', validate(updateListSchema), ListController.update);
router.delete('/lists/:id', ListController.delete);

export default router;

import { Router } from 'express';
import { BoardController } from './board.controller';
import { validate } from '../../middlewares/validate';
import { authenticate } from '../../middlewares/auth';
import { createBoardSchema, updateBoardSchema, addMemberSchema } from './board.schema';

const router = Router();

// All board routes require authentication
router.use(authenticate);

router.post('/', validate(createBoardSchema), BoardController.create);
router.get('/', BoardController.getAll);
router.get('/:id', BoardController.getById);
router.put('/:id', validate(updateBoardSchema), BoardController.update);
router.delete('/:id', BoardController.delete);
router.post('/:id/members', validate(addMemberSchema), BoardController.addMember);
router.delete('/:id/members/:memberId', BoardController.removeMember);

export default router;

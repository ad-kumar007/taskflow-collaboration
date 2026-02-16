import { Router } from 'express';
import { TaskController } from './task.controller';
import { validate } from '../../middlewares/validate';
import { authenticate } from '../../middlewares/auth';
import { createTaskSchema, updateTaskSchema, moveTaskSchema, assignUserSchema } from './task.schema';

const router = Router();
router.use(authenticate);

// Board-scoped
router.post('/boards/:boardId/tasks', validate(createTaskSchema), TaskController.create);
router.get('/boards/:boardId/tasks', TaskController.getByBoard);

// Task-scoped
router.get('/tasks/:id', TaskController.getById);
router.put('/tasks/:id', validate(updateTaskSchema), TaskController.update);
router.delete('/tasks/:id', TaskController.delete);
router.put('/tasks/:id/move', validate(moveTaskSchema), TaskController.move);

// Assignment
router.post('/tasks/:id/assignees', validate(assignUserSchema), TaskController.assignUser);
router.delete('/tasks/:id/assignees/:userId', TaskController.unassignUser);

export default router;

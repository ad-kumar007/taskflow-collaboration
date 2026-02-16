import { Response, NextFunction } from 'express';
import { TaskService } from './task.service';
import { AuthRequest } from '../../types';
import { emitToBoard } from '../../socket';
import { SOCKET_EVENTS } from '../../config/constants';

export class TaskController {
    static async create(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const { title, description = '', status = 'todo', listId, position } = req.body;
            const task = await TaskService.create(
                req.params.boardId,
                listId,
                title,
                description,
                status,
                req.user!.id,
                position
            );
            // Emit real-time event to board room
            emitToBoard(req.params.boardId, SOCKET_EVENTS.TASK_CREATED, task);
            res.status(201).json({ success: true, data: task });
        } catch (error) {
            next(error);
        }
    }

    static async getByBoard(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const result = await TaskService.getByBoard(req.params.boardId, req.user!.id, {
                page: Number(req.query.page) || undefined,
                limit: Number(req.query.limit) || undefined,
                search: req.query.search as string,
                status: req.query.status as string,
                listId: req.query.listId as string,
            });
            res.json({ success: true, data: result });
        } catch (error) {
            next(error);
        }
    }

    static async getById(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const task = await TaskService.getById(req.params.id, req.user!.id);
            res.json({ success: true, data: task });
        } catch (error) {
            next(error);
        }
    }

    static async update(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const task = await TaskService.update(req.params.id, req.user!.id, req.body);
            // Emit real-time update
            if (task.list) {
                emitToBoard(task.list.boardId, SOCKET_EVENTS.TASK_UPDATED, task);
            }
            res.json({ success: true, data: task });
        } catch (error) {
            next(error);
        }
    }

    static async delete(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const boardId = await TaskService.delete(req.params.id, req.user!.id);
            // Emit real-time delete
            emitToBoard(boardId, SOCKET_EVENTS.TASK_DELETED, { taskId: req.params.id });
            res.json({ success: true, message: 'Task deleted', data: { boardId } });
        } catch (error) {
            next(error);
        }
    }

    static async move(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const { listId, position } = req.body;
            const result = await TaskService.move(req.params.id, req.user!.id, listId, position);
            // Emit real-time move
            emitToBoard(result.boardId, SOCKET_EVENTS.TASK_MOVED, {
                taskId: req.params.id,
                task: result.task,
                fromListId: listId,
                toListId: listId,
                position,
            });
            res.json({ success: true, data: result.task });
        } catch (error) {
            next(error);
        }
    }

    static async assignUser(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const result = await TaskService.assignUser(req.params.id, req.user!.id, req.body.userId);
            // Emit real-time assignment
            emitToBoard(result.boardId, SOCKET_EVENTS.MEMBER_ASSIGNED, {
                taskId: req.params.id,
                userId: req.body.userId,
                assignee: result.assignee,
            });
            res.status(201).json({ success: true, data: result.assignee });
        } catch (error) {
            next(error);
        }
    }

    static async unassignUser(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const boardId = await TaskService.unassignUser(req.params.id, req.user!.id, req.params.userId);
            emitToBoard(boardId, SOCKET_EVENTS.MEMBER_ASSIGNED, {
                taskId: req.params.id,
                userId: req.params.userId,
                action: 'unassigned',
            });
            res.json({ success: true, message: 'User unassigned' });
        } catch (error) {
            next(error);
        }
    }
}

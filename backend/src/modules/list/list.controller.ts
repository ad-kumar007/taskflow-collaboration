import { Response, NextFunction } from 'express';
import { ListService } from './list.service';
import { AuthRequest } from '../../types';
import { emitToBoard } from '../../socket';
import { SOCKET_EVENTS } from '../../config/constants';

export class ListController {
    static async create(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const { title, position } = req.body;
            const list = await ListService.create(req.params.boardId, title, req.user!.id, position);
            emitToBoard(req.params.boardId, SOCKET_EVENTS.LIST_CREATED, list);
            res.status(201).json({ success: true, data: list });
        } catch (error) {
            next(error);
        }
    }

    static async getByBoard(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const lists = await ListService.getByBoard(req.params.boardId, req.user!.id);
            res.json({ success: true, data: lists });
        } catch (error) {
            next(error);
        }
    }

    static async update(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const list = await ListService.update(req.params.id, req.user!.id, req.body);
            res.json({ success: true, data: list });
        } catch (error) {
            next(error);
        }
    }

    static async delete(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const boardId = await ListService.delete(req.params.id, req.user!.id);
            emitToBoard(boardId, SOCKET_EVENTS.LIST_DELETED, { listId: req.params.id });
            res.json({ success: true, message: 'List deleted', data: { boardId } });
        } catch (error) {
            next(error);
        }
    }
}

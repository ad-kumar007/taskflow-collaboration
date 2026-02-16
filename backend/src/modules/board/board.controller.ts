import { Response, NextFunction } from 'express';
import { BoardService } from './board.service';
import { AuthRequest } from '../../types';

export class BoardController {
    static async create(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const { title, description = '' } = req.body;
            const board = await BoardService.create(title, description, req.user!.id);
            res.status(201).json({ success: true, data: board });
        } catch (error) {
            next(error);
        }
    }

    static async getAll(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const boards = await BoardService.getUserBoards(req.user!.id);
            res.json({ success: true, data: boards });
        } catch (error) {
            next(error);
        }
    }

    static async getById(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const board = await BoardService.getById(req.params.id, req.user!.id);
            res.json({ success: true, data: board });
        } catch (error) {
            next(error);
        }
    }

    static async update(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const board = await BoardService.update(req.params.id, req.user!.id, req.body);
            res.json({ success: true, data: board });
        } catch (error) {
            next(error);
        }
    }

    static async delete(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            await BoardService.delete(req.params.id, req.user!.id);
            res.json({ success: true, message: 'Board deleted' });
        } catch (error) {
            next(error);
        }
    }

    static async addMember(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const member = await BoardService.addMember(req.params.id, req.body.email, req.user!.id);
            res.status(201).json({ success: true, data: member });
        } catch (error) {
            next(error);
        }
    }

    static async removeMember(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            await BoardService.removeMember(req.params.id, req.params.memberId, req.user!.id);
            res.json({ success: true, message: 'Member removed' });
        } catch (error) {
            next(error);
        }
    }
}

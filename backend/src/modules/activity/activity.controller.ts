import { Response, NextFunction } from 'express';
import { ActivityService } from './activity.service';
import { AuthRequest } from '../../types';
import { BoardService } from '../board/board.service';

export class ActivityController {
    static async getByBoard(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const { boardId } = req.params;
            await BoardService.assertMembership(boardId, req.user!.id);

            const page = Number(req.query.page) || 1;
            const limit = Number(req.query.limit) || 20;

            const result = await ActivityService.getByBoard(boardId, page, limit);
            res.json({ success: true, data: result });
        } catch (error) {
            next(error);
        }
    }
}

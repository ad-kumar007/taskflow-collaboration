import prisma from '../../lib/prisma';
import { PAGINATION } from '../../config/constants';

export class ActivityService {
    /** Log an activity event */
    static async log(
        action: string,
        boardId: string,
        taskId: string | null,
        userId: string,
        details: string = ''
    ) {
        return prisma.activityLog.create({
            data: { action, boardId, taskId, userId, details },
        });
    }

    /** Get paginated activity log for a board */
    static async getByBoard(boardId: string, page: number = 1, limit: number = PAGINATION.DEFAULT_LIMIT) {
        const skip = (page - 1) * limit;

        const [items, total] = await Promise.all([
            prisma.activityLog.findMany({
                where: { boardId },
                include: {
                    user: { select: { id: true, name: true, email: true } },
                    task: { select: { id: true, title: true } },
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            prisma.activityLog.count({ where: { boardId } }),
        ]);

        return {
            items,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }
}

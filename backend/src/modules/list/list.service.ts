import prisma from '../../lib/prisma';
import { AppError } from '../../middlewares/errorHandler';
import { BoardService } from '../board/board.service';

export class ListService {
    /** Create a list in a board */
    static async create(boardId: string, title: string, userId: string, position?: number) {
        await BoardService.assertMembership(boardId, userId);

        // Auto-assign position if not provided
        if (position === undefined) {
            const maxPos = await prisma.list.aggregate({
                where: { boardId },
                _max: { position: true },
            });
            position = (maxPos._max.position ?? -1) + 1;
        }

        const list = await prisma.list.create({
            data: { title, position, boardId },
            include: {
                tasks: {
                    orderBy: { position: 'asc' },
                    include: {
                        createdBy: { select: { id: true, name: true, email: true } },
                        assignees: {
                            include: { user: { select: { id: true, name: true, email: true } } },
                        },
                    },
                },
            },
        });
        return list;
    }

    /** Get all lists for a board */
    static async getByBoard(boardId: string, userId: string) {
        await BoardService.assertMembership(boardId, userId);

        return prisma.list.findMany({
            where: { boardId },
            orderBy: { position: 'asc' },
            include: {
                tasks: {
                    orderBy: { position: 'asc' },
                    include: {
                        createdBy: { select: { id: true, name: true, email: true } },
                        assignees: {
                            include: { user: { select: { id: true, name: true, email: true } } },
                        },
                    },
                },
            },
        });
    }

    /** Update a list */
    static async update(listId: string, userId: string, data: { title?: string; position?: number }) {
        const list = await prisma.list.findUnique({ where: { id: listId } });
        if (!list) throw new AppError('List not found', 404);

        await BoardService.assertMembership(list.boardId, userId);

        return prisma.list.update({
            where: { id: listId },
            data,
            include: {
                tasks: {
                    orderBy: { position: 'asc' },
                    include: {
                        createdBy: { select: { id: true, name: true, email: true } },
                        assignees: {
                            include: { user: { select: { id: true, name: true, email: true } } },
                        },
                    },
                },
            },
        });
    }

    /** Delete a list */
    static async delete(listId: string, userId: string) {
        const list = await prisma.list.findUnique({ where: { id: listId } });
        if (!list) throw new AppError('List not found', 404);

        await BoardService.assertMembership(list.boardId, userId);

        await prisma.list.delete({ where: { id: listId } });
        return list.boardId;
    }
}

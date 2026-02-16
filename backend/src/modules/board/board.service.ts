import prisma from '../../lib/prisma';
import { AppError } from '../../middlewares/errorHandler';
import { BOARD_ROLES } from '../../config/constants';

export class BoardService {
    /** Create a new board and add the creator as owner */
    static async create(title: string, description: string, userId: string) {
        const board = await prisma.board.create({
            data: {
                title,
                description,
                createdById: userId,
                members: {
                    create: { userId, role: BOARD_ROLES.OWNER },
                },
            },
            include: {
                createdBy: { select: { id: true, name: true, email: true } },
                members: {
                    include: { user: { select: { id: true, name: true, email: true } } },
                },
                _count: { select: { lists: true } },
            },
        });
        return board;
    }

    /** Get all boards the user is a member of */
    static async getUserBoards(userId: string) {
        const boards = await prisma.board.findMany({
            where: { members: { some: { userId } } },
            include: {
                createdBy: { select: { id: true, name: true, email: true } },
                members: {
                    include: { user: { select: { id: true, name: true, email: true } } },
                },
                _count: { select: { lists: true } },
            },
            orderBy: { updatedAt: 'desc' },
        });
        return boards;
    }

    /** Get a single board with all its data */
    static async getById(boardId: string, userId: string) {
        await this.assertMembership(boardId, userId);

        const board = await prisma.board.findUnique({
            where: { id: boardId },
            include: {
                createdBy: { select: { id: true, name: true, email: true } },
                members: {
                    include: { user: { select: { id: true, name: true, email: true } } },
                },
                lists: {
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
                },
            },
        });

        if (!board) throw new AppError('Board not found', 404);
        return board;
    }

    /** Update board */
    static async update(boardId: string, userId: string, data: { title?: string; description?: string }) {
        await this.assertMembership(boardId, userId);
        return prisma.board.update({
            where: { id: boardId },
            data,
            include: {
                createdBy: { select: { id: true, name: true, email: true } },
                members: {
                    include: { user: { select: { id: true, name: true, email: true } } },
                },
            },
        });
    }

    /** Delete board (only owner) */
    static async delete(boardId: string, userId: string) {
        const membership = await prisma.boardMember.findUnique({
            where: { userId_boardId: { userId, boardId } },
        });
        if (!membership || membership.role !== BOARD_ROLES.OWNER) {
            throw new AppError('Only the board owner can delete the board', 403);
        }
        await prisma.board.delete({ where: { id: boardId } });
    }

    /** Add a member to the board by email */
    static async addMember(boardId: string, email: string, currentUserId: string) {
        await this.assertMembership(boardId, currentUserId);

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) throw new AppError('User not found with that email', 404);

        const existing = await prisma.boardMember.findUnique({
            where: { userId_boardId: { userId: user.id, boardId } },
        });
        if (existing) throw new AppError('User is already a member of this board', 409);

        const member = await prisma.boardMember.create({
            data: { userId: user.id, boardId, role: BOARD_ROLES.MEMBER },
            include: { user: { select: { id: true, name: true, email: true } } },
        });
        return member;
    }

    /** Remove a member from the board */
    static async removeMember(boardId: string, memberId: string, currentUserId: string) {
        const currentMembership = await prisma.boardMember.findUnique({
            where: { userId_boardId: { userId: currentUserId, boardId } },
        });
        if (!currentMembership || currentMembership.role !== BOARD_ROLES.OWNER) {
            throw new AppError('Only the board owner can remove members', 403);
        }
        if (memberId === currentUserId) {
            throw new AppError('Cannot remove yourself from the board', 400);
        }

        await prisma.boardMember.delete({
            where: { userId_boardId: { userId: memberId, boardId } },
        });
    }

    /** Verify user is a member of the board */
    static async assertMembership(boardId: string, userId: string) {
        const membership = await prisma.boardMember.findUnique({
            where: { userId_boardId: { userId, boardId } },
        });
        if (!membership) {
            throw new AppError('You are not a member of this board', 403);
        }
        return membership;
    }
}

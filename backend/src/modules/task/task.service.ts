import prisma from '../../lib/prisma';
import { AppError } from '../../middlewares/errorHandler';
import { BoardService } from '../board/board.service';
import { ActivityService } from '../activity/activity.service';
import { ACTIVITY_ACTIONS, PAGINATION } from '../../config/constants';

/** Standard includes for task queries */
const TASK_INCLUDE = {
    createdBy: { select: { id: true, name: true, email: true } },
    assignees: {
        include: { user: { select: { id: true, name: true, email: true } } },
    },
    list: { select: { id: true, title: true, boardId: true } },
} as const;

export class TaskService {
    /** Create a task in a list */
    static async create(
        boardId: string,
        listId: string,
        title: string,
        description: string,
        status: string,
        userId: string,
        position?: number
    ) {
        await BoardService.assertMembership(boardId, userId);

        // Verify list belongs to the board
        const list = await prisma.list.findFirst({ where: { id: listId, boardId } });
        if (!list) throw new AppError('List not found in this board', 404);

        // Auto-assign position
        if (position === undefined) {
            const maxPos = await prisma.task.aggregate({
                where: { listId },
                _max: { position: true },
            });
            position = (maxPos._max.position ?? -1) + 1;
        }

        const task = await prisma.task.create({
            data: { title, description, status, position, listId, createdById: userId },
            include: TASK_INCLUDE,
        });

        // Log activity
        await ActivityService.log(
            ACTIVITY_ACTIONS.TASK_CREATED,
            boardId,
            task.id,
            userId,
            JSON.stringify({ title })
        );

        return task;
    }

    /** Get paginated tasks for a board with search & filters */
    static async getByBoard(
        boardId: string,
        userId: string,
        options: {
            page?: number;
            limit?: number;
            search?: string;
            status?: string;
            listId?: string;
        }
    ) {
        await BoardService.assertMembership(boardId, userId);

        const page = options.page || PAGINATION.DEFAULT_PAGE;
        const limit = Math.min(options.limit || PAGINATION.DEFAULT_LIMIT, PAGINATION.MAX_LIMIT);
        const skip = (page - 1) * limit;

        // Build filter conditions
        const where: any = { list: { boardId } };

        if (options.search) {
            where.OR = [
                { title: { contains: options.search } },
                { description: { contains: options.search } },
            ];
        }
        if (options.status) {
            where.status = options.status;
        }
        if (options.listId) {
            where.listId = options.listId;
        }

        const [items, total] = await Promise.all([
            prisma.task.findMany({
                where,
                include: TASK_INCLUDE,
                orderBy: { position: 'asc' },
                skip,
                take: limit,
            }),
            prisma.task.count({ where }),
        ]);

        return {
            items,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }

    /** Get a single task by ID */
    static async getById(taskId: string, userId: string) {
        const task = await prisma.task.findUnique({
            where: { id: taskId },
            include: TASK_INCLUDE,
        });
        if (!task) throw new AppError('Task not found', 404);

        await BoardService.assertMembership(task.list.boardId, userId);
        return task;
    }

    /** Update a task */
    static async update(taskId: string, userId: string, data: { title?: string; description?: string; status?: string }) {
        const existing = await prisma.task.findUnique({
            where: { id: taskId },
            include: { list: { select: { boardId: true } } },
        });
        if (!existing) throw new AppError('Task not found', 404);

        await BoardService.assertMembership(existing.list.boardId, userId);

        const task = await prisma.task.update({
            where: { id: taskId },
            data,
            include: TASK_INCLUDE,
        });

        await ActivityService.log(
            ACTIVITY_ACTIONS.TASK_UPDATED,
            existing.list.boardId,
            taskId,
            userId,
            JSON.stringify(data)
        );

        return task;
    }

    /** Delete a task */
    static async delete(taskId: string, userId: string) {
        const task = await prisma.task.findUnique({
            where: { id: taskId },
            include: { list: { select: { boardId: true, title: true } } },
        });
        if (!task) throw new AppError('Task not found', 404);

        await BoardService.assertMembership(task.list.boardId, userId);

        await ActivityService.log(
            ACTIVITY_ACTIONS.TASK_DELETED,
            task.list.boardId,
            taskId,
            userId,
            JSON.stringify({ title: task.title })
        );

        await prisma.task.delete({ where: { id: taskId } });
        return task.list.boardId;
    }

    /** Move a task to a different list and/or position */
    static async move(taskId: string, userId: string, targetListId: string, position: number) {
        const task = await prisma.task.findUnique({
            where: { id: taskId },
            include: { list: { select: { boardId: true, title: true } } },
        });
        if (!task) throw new AppError('Task not found', 404);

        const boardId = task.list.boardId;
        await BoardService.assertMembership(boardId, userId);

        // Verify target list belongs to same board
        const targetList = await prisma.list.findFirst({ where: { id: targetListId, boardId } });
        if (!targetList) throw new AppError('Target list not found in this board', 404);

        const fromListTitle = task.list.title;

        const updated = await prisma.task.update({
            where: { id: taskId },
            data: { listId: targetListId, position },
            include: TASK_INCLUDE,
        });

        await ActivityService.log(
            ACTIVITY_ACTIONS.TASK_MOVED,
            boardId,
            taskId,
            userId,
            JSON.stringify({ from: fromListTitle, to: targetList.title, position })
        );

        return { task: updated, boardId };
    }

    /** Assign a user to a task */
    static async assignUser(taskId: string, userId: string, assigneeUserId: string) {
        const task = await prisma.task.findUnique({
            where: { id: taskId },
            include: { list: { select: { boardId: true } } },
        });
        if (!task) throw new AppError('Task not found', 404);

        const boardId = task.list.boardId;
        await BoardService.assertMembership(boardId, userId);
        await BoardService.assertMembership(boardId, assigneeUserId);

        // Check if already assigned
        const existing = await prisma.taskAssignee.findUnique({
            where: { taskId_userId: { taskId, userId: assigneeUserId } },
        });
        if (existing) throw new AppError('User is already assigned to this task', 409);

        const assignee = await prisma.taskAssignee.create({
            data: { taskId, userId: assigneeUserId },
            include: { user: { select: { id: true, name: true, email: true } } },
        });

        await ActivityService.log(
            ACTIVITY_ACTIONS.MEMBER_ASSIGNED,
            boardId,
            taskId,
            userId,
            JSON.stringify({ assignedUser: assignee.user.name })
        );

        return { assignee, boardId };
    }

    /** Unassign a user from a task */
    static async unassignUser(taskId: string, userId: string, assigneeUserId: string) {
        const task = await prisma.task.findUnique({
            where: { id: taskId },
            include: { list: { select: { boardId: true } } },
        });
        if (!task) throw new AppError('Task not found', 404);

        const boardId = task.list.boardId;
        await BoardService.assertMembership(boardId, userId);

        const assignee = await prisma.taskAssignee.findUnique({
            where: { taskId_userId: { taskId, userId: assigneeUserId } },
        });
        if (!assignee) throw new AppError('User is not assigned to this task', 404);

        await prisma.taskAssignee.delete({
            where: { taskId_userId: { taskId, userId: assigneeUserId } },
        });

        const user = await prisma.user.findUnique({
            where: { id: assigneeUserId },
            select: { name: true },
        });

        await ActivityService.log(
            ACTIVITY_ACTIONS.MEMBER_UNASSIGNED,
            boardId,
            taskId,
            userId,
            JSON.stringify({ unassignedUser: user?.name })
        );

        return boardId;
    }
}

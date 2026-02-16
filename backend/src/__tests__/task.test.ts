import { AuthService } from '../modules/auth/auth.service';
import { TaskService } from '../modules/task/task.service';
import { BoardService } from '../modules/board/board.service';
import { ListService } from '../modules/list/list.service';
import prisma from '../lib/prisma';

describe('Task Service', () => {
    let userId: string;
    let boardId: string;
    let listId: string;
    let taskId: string;

    const testSuffix = Date.now();

    beforeAll(async () => {
        // Create a test user, board, and list
        const auth = await AuthService.signup(
            `tasktest-${testSuffix}@example.com`,
            'Task Tester',
            'password123'
        );
        userId = auth.user.id;

        const board = await BoardService.create('Test Board', 'For testing', userId);
        boardId = board.id;

        const list = await ListService.create(boardId, 'Test List', userId, 0);
        listId = list.id;
    });

    afterAll(async () => {
        try {
            await prisma.board.deleteMany({ where: { id: boardId } });
            await prisma.user.deleteMany({ where: { id: userId } });
        } catch {
            /* ignore */
        }
        await prisma.$disconnect();
    });

    describe('create', () => {
        it('should create a task in the specified list', async () => {
            const task = await TaskService.create(
                boardId, listId, 'Test Task', 'A test description', 'todo', userId
            );

            expect(task).toHaveProperty('id');
            expect(task.title).toBe('Test Task');
            expect(task.description).toBe('A test description');
            expect(task.status).toBe('todo');
            taskId = task.id;
        });
    });

    describe('getByBoard', () => {
        it('should return paginated tasks', async () => {
            const result = await TaskService.getByBoard(boardId, userId, {
                page: 1,
                limit: 10,
            });

            expect(result).toHaveProperty('items');
            expect(result).toHaveProperty('total');
            expect(result).toHaveProperty('page', 1);
            expect(Array.isArray(result.items)).toBe(true);
            expect(result.items.length).toBeGreaterThan(0);
        });

        it('should filter by search query', async () => {
            const result = await TaskService.getByBoard(boardId, userId, {
                search: 'Test Task',
            });

            expect(result.items.length).toBeGreaterThan(0);
            expect(result.items[0].title).toContain('Test Task');
        });
    });

    describe('getById', () => {
        it('should return a single task', async () => {
            const task = await TaskService.getById(taskId, userId);

            expect(task.id).toBe(taskId);
            expect(task.title).toBe('Test Task');
        });
    });

    describe('update', () => {
        it('should update task fields', async () => {
            const updated = await TaskService.update(taskId, userId, {
                title: 'Updated Task',
                status: 'in_progress',
            });

            expect(updated.title).toBe('Updated Task');
            expect(updated.status).toBe('in_progress');
        });
    });

    describe('delete', () => {
        it('should delete the task', async () => {
            const result = await TaskService.delete(taskId, userId);
            expect(typeof result).toBe('string'); // Returns boardId

            await expect(TaskService.getById(taskId, userId)).rejects.toThrow();
        });
    });
});

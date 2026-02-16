import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Seeding database...');

    // Create demo users
    const hashedPassword = await bcrypt.hash('password123', 10);

    const alice = await prisma.user.upsert({
        where: { email: 'alice@demo.com' },
        update: {},
        create: {
            email: 'alice@demo.com',
            name: 'Alice Johnson',
            password: hashedPassword,
        },
    });

    const bob = await prisma.user.upsert({
        where: { email: 'bob@demo.com' },
        update: {},
        create: {
            email: 'bob@demo.com',
            name: 'Bob Smith',
            password: hashedPassword,
        },
    });

    const charlie = await prisma.user.upsert({
        where: { email: 'charlie@demo.com' },
        update: {},
        create: {
            email: 'charlie@demo.com',
            name: 'Charlie Davis',
            password: hashedPassword,
        },
    });

    // Create a demo board
    const board = await prisma.board.upsert({
        where: { id: 'demo-board-1' },
        update: {},
        create: {
            id: 'demo-board-1',
            title: 'Project Alpha',
            description: 'Main project board for team collaboration',
            createdById: alice.id,
        },
    });

    // Add members
    for (const user of [alice, bob, charlie]) {
        await prisma.boardMember.upsert({
            where: { userId_boardId: { userId: user.id, boardId: board.id } },
            update: {},
            create: {
                userId: user.id,
                boardId: board.id,
                role: user.id === alice.id ? 'owner' : 'member',
            },
        });
    }

    // Create lists
    const todoList = await prisma.list.upsert({
        where: { id: 'list-todo' },
        update: {},
        create: { id: 'list-todo', title: 'To Do', position: 0, boardId: board.id },
    });

    const inProgressList = await prisma.list.upsert({
        where: { id: 'list-in-progress' },
        update: {},
        create: { id: 'list-in-progress', title: 'In Progress', position: 1, boardId: board.id },
    });

    const doneList = await prisma.list.upsert({
        where: { id: 'list-done' },
        update: {},
        create: { id: 'list-done', title: 'Done', position: 2, boardId: board.id },
    });

    // Create sample tasks
    const tasks = [
        { id: 'task-1', title: 'Design landing page', description: 'Create wireframes for the landing page', status: 'todo', position: 0, listId: todoList.id, createdById: alice.id },
        { id: 'task-2', title: 'Set up CI/CD pipeline', description: 'Configure GitHub Actions for automated deployments', status: 'todo', position: 1, listId: todoList.id, createdById: bob.id },
        { id: 'task-3', title: 'Implement user auth', description: 'JWT-based authentication with signup and login', status: 'in_progress', position: 0, listId: inProgressList.id, createdById: alice.id },
        { id: 'task-4', title: 'Write API documentation', description: 'Document all REST endpoints using OpenAPI spec', status: 'in_progress', position: 1, listId: inProgressList.id, createdById: charlie.id },
        { id: 'task-5', title: 'Database schema design', description: 'Design and implement the relational database schema', status: 'done', position: 0, listId: doneList.id, createdById: alice.id },
    ];

    for (const task of tasks) {
        await prisma.task.upsert({
            where: { id: task.id },
            update: {},
            create: task,
        });
    }

    // Assign users to tasks
    const assignments = [
        { taskId: 'task-1', userId: alice.id },
        { taskId: 'task-1', userId: bob.id },
        { taskId: 'task-3', userId: alice.id },
        { taskId: 'task-4', userId: charlie.id },
        { taskId: 'task-5', userId: alice.id },
    ];

    for (const assignment of assignments) {
        await prisma.taskAssignee.upsert({
            where: { taskId_userId: { taskId: assignment.taskId, userId: assignment.userId } },
            update: {},
            create: assignment,
        });
    }

    console.log('✅ Database seeded successfully!');
    console.log('📧 Demo credentials:');
    console.log('   alice@demo.com / password123');
    console.log('   bob@demo.com / password123');
    console.log('   charlie@demo.com / password123');
}

main()
    .then(() => prisma.$disconnect())
    .catch((e) => {
        console.error(e);
        prisma.$disconnect();
        process.exit(1);
    });

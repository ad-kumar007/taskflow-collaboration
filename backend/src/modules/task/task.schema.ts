import { z } from 'zod';

export const createTaskSchema = z.object({
    title: z.string().min(1, 'Title is required').max(500),
    description: z.string().max(5000).optional(),
    status: z.enum(['todo', 'in_progress', 'done']).optional(),
    listId: z.string().min(1, 'List ID is required'),
    position: z.number().int().min(0).optional(),
});

export const updateTaskSchema = z.object({
    title: z.string().min(1).max(500).optional(),
    description: z.string().max(5000).optional(),
    status: z.enum(['todo', 'in_progress', 'done']).optional(),
});

export const moveTaskSchema = z.object({
    listId: z.string().min(1, 'Target list ID is required'),
    position: z.number().int().min(0),
});

export const assignUserSchema = z.object({
    userId: z.string().min(1, 'User ID is required'),
});

export const taskQuerySchema = z.object({
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
    search: z.string().optional(),
    status: z.enum(['todo', 'in_progress', 'done']).optional(),
    listId: z.string().optional(),
});

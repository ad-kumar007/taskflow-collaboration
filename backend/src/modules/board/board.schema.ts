import { z } from 'zod';

export const createBoardSchema = z.object({
    title: z.string().min(1, 'Title is required').max(200),
    description: z.string().max(1000).optional(),
});

export const updateBoardSchema = z.object({
    title: z.string().min(1).max(200).optional(),
    description: z.string().max(1000).optional(),
});

export const addMemberSchema = z.object({
    email: z.string().email('Invalid email address'),
});

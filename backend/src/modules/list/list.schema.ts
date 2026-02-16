import { z } from 'zod';

export const createListSchema = z.object({
    title: z.string().min(1, 'Title is required').max(200),
    position: z.number().int().min(0).optional(),
});

export const updateListSchema = z.object({
    title: z.string().min(1).max(200).optional(),
    position: z.number().int().min(0).optional(),
});

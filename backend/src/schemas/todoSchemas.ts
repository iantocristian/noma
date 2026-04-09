import { z } from 'zod';

export const createTodoSchema = z.object({
  title: z
    .string({ required_error: 'Title is required' })
    .trim()
    .min(1, 'Title is required')
    .max(256, 'Title must be 256 characters or less'),
});

export const updateTodoSchema = z.object({
  completed: z.boolean({ required_error: 'Completed status is required' }),
});

export type CreateTodoInput = z.infer<typeof createTodoSchema>;
export type UpdateTodoInput = z.infer<typeof updateTodoSchema>;

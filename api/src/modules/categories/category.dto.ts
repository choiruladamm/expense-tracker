import { z } from 'zod';

export const CreateCategorySchema = z.object({
  name: z
    .string()
    .min(1, 'Category name is required')
    .max(50, 'Category name must be less than 50 characters')
    .trim(),
  color: z
    .string()
    .regex(
      /^#[0-9A-Fa-f]{6}$/,
      'Color must be a valid hex format (e.g., #FF6B6B)'
    )
    .default('#6366f1'),
  icon: z.string().optional(),
  type: z.enum(['INCOME', 'EXPENSE'], {
    error: () => ({ message: 'Type must be either "INCOME" or "EXPENSE"' }),
  }),
});

export const UpdateCategorySchema = CreateCategorySchema.partial();

export type CreateCategoryDto = z.infer<typeof CreateCategorySchema>;
export type UpdateCategoryDto = z.infer<typeof UpdateCategorySchema>;

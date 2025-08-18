import { z } from 'zod';

export const CreateTransactionSchema = z.object({
  amount: z.number().positive('Amount must be positive'),
  description: z
    .string()
    .min(1, 'Description is required')
    .max(200, 'Description too long'),
  type: z.enum(['INCOME', 'EXPENSE'], {
    error: () => ({ message: 'Type must be either "INCOME" or "EXPENSE"' }),
  }),
  date: z
    .string()
    .datetime()
    .or(z.date())
    .transform((val) => new Date(val)),
  categoryId: z.string().cuid('Invalid category ID'),
  notes: z.string().max(500, 'Notes too long').optional(),
});
export const UpdateTransactionSchema = CreateTransactionSchema.partial();

export const TransactionQuerySchema = z.object({
  page: z
    .string()
    .regex(/^\d+$/, 'Page must be a number')
    .transform(Number)
    .optional()
    .default(1),
  limit: z
    .string()
    .regex(/^\d+$/, 'Limit must be a number')
    .transform(Number)
    .optional()
    .default(10),
  type: z.enum(['INCOME', 'EXPENSE']).optional(),
  categoryId: z.string().cuid('Invalid category ID').optional(),
  search: z.string().min(1, 'Search term cannot be empty').optional(),
  dateFrom: z.string().datetime('Invalid date format').optional(),
  dateTo: z.string().datetime('Invalid date format').optional(),
  sortBy: z.enum(['date', 'amount', 'createdAt']).optional().default('date'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});

export type CreateTransactionDto = z.infer<typeof CreateTransactionSchema>;
export type UpdateTransactionDto = z.infer<typeof UpdateTransactionSchema>;
export type TransactionQueryDto = z.infer<typeof TransactionQuerySchema>;

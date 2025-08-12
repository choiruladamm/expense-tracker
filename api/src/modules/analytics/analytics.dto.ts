import { z } from 'zod';

export const MonthlyBreakdownParamsSchema = z.object({
  year: z
    .string()
    .transform(Number)
    .refine((val) => val >= 2020 && val <= 2030, {
      message: 'Year must be between 2020 and 2030',
    }),
});

export const SummaryQuerySchema = z.object({
  month: z.string().transform(Number).optional(),
  year: z.string().transform(Number).optional(),
});


export type MonthlyBreakdownParams = z.infer<typeof MonthlyBreakdownParamsSchema>;
export type SummaryQuery = z.infer<typeof SummaryQuerySchema>;
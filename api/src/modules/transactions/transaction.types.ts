import { PaginatedResponse } from "@/shared/types/pagination.types";

export interface TransactionWithCategory {
  id: string;
  amount: number;
  description: string;
  type: 'INCOME' | 'EXPENSE';
  date: Date;
  receiptUrl?: string | null;
  notes?: string | null;
  userId: string;
  categoryId: string;
  category: {
    id: string;
    name: string;
    color: string;
    icon?: string | null;
    type: 'INCOME' | 'EXPENSE';
  };
  createdAt: Date;
  updatedAt: Date;
}

export type TransactionsPaginated = PaginatedResponse<TransactionWithCategory>;
import { prisma } from '@/shared/config/database';
import {
  CreateTransactionDto,
  TransactionFiltersDto,
  UpdateTransactionDto,
} from './transaction.dto';
import {
  TransactionsPaginated,
  TransactionWithCategory,
} from './transaction.types';
import * as path from 'path';
import * as fs from 'fs/promises';

export class TransactionService {
  async createTransaction(
    userId: string,
    data: CreateTransactionDto
  ): Promise<TransactionWithCategory> {
    const category = await prisma.category.findFirst({
      where: {
        id: data.categoryId,
        userId,
      },
    });

    if (!category) {
      throw new Error('Category not found or does not belong to user');
    }

    // Validate transaction type matches category type
    if (data.type !== category.type) {
      throw new Error(
        `Cannot create ${data.type} transaction in ${category.type} category`
      );
    }

    // Validate date is not in future
    if (data.date > new Date()) {
      throw new Error('Transaction date cannot be in the future');
    }

    const transaction = await prisma.transaction.create({
      data: {
        amount: data.amount,
        description: data.description,
        type: data.type,
        date: data.date,
        categoryId: data.categoryId,
        notes: data.notes,
        userId,
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            color: true,
            icon: true,
            type: true,
          },
        },
      },
    });

    return transaction;
  }

  async getTransactions(
    userId: string,
    filters: TransactionFiltersDto
  ): Promise<TransactionsPaginated> {
    const page = Number(filters.page) || 1;
    const limit = Math.min(Number(filters.limit) || 10, 100); // Max 100 items per page

    // Build where clause
    const where: any = { userId };

    // Type filter
    if (filters.type) {
      where.type = filters.type;
    }

    // Category filter
    if (filters.categoryId) {
      // Validate category belongs to user
      const category = await prisma.category.findFirst({
        where: { id: filters.categoryId, userId },
      });

      if (!category) {
        throw new Error('Category not found or does not belong to user');
      }

      where.categoryId = filters.categoryId;
    }

    // Search filter (description and notes)
    if (filters.search) {
      where.OR = [
        { description: { contains: filters.search, mode: 'insensitive' } },
        { notes: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    // Date range filter
    if (filters.dateFrom || filters.dateTo) {
      where.date = {};
      if (filters.dateFrom) {
        where.date.gte = new Date(filters.dateFrom);
      }
      if (filters.dateTo) {
        // Set time to end of day for dateTo
        const endDate = new Date(filters.dateTo);
        endDate.setHours(23, 59, 59, 999);
        where.date.lte = endDate;
      }
    }

    // Build orderBy clause
    const orderBy: any = {};
    const sortBy = filters.sortBy || 'date';
    const sortOrder = filters.sortOrder || 'desc';
    orderBy[sortBy] = sortOrder;

    // Execute queries in parallel
    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        include: {
          category: {
            select: {
              id: true,
              name: true,
              color: true,
              icon: true,
              type: true,
            },
          },
        },
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.transaction.count({ where }),
    ]);

    // Calculate pagination metadata
    const totalPages = Math.ceil(total / limit);
    const hasNext = page < totalPages;
    const hasPrev = page > 1;

    return {
      data: transactions,
      meta: {
        page,
        limit,
        total,
        totalPages,
        hasNext,
        hasPrev,
      },
    };
  }

  async getTransactionById(
    userId: string,
    transactionId: string
  ): Promise<TransactionWithCategory> {
    const transaction = await prisma.transaction.findFirst({
      where: {
        id: transactionId,
        userId,
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            color: true,
            icon: true,
            type: true,
          },
        },
      },
    });

    if (!transaction) {
      throw new Error('Transaction not found');
    }

    return transaction;
  }

  async updateTransaction(
    userId: string,
    transactionId: string,
    data: UpdateTransactionDto
  ): Promise<TransactionWithCategory> {
    // Check if transaction exists and belongs to user
    const existingTransaction = await this.getTransactionById(
      userId,
      transactionId
    );

    // If updating categoryId, validate new category
    if (data.categoryId && data.categoryId !== existingTransaction.categoryId) {
      const category = await prisma.category.findFirst({
        where: {
          id: data.categoryId,
          userId,
        },
      });

      if (!category) {
        throw new Error('Category not found or does not belong to user');
      }

      // Check type compatibility
      const transactionType = data.type || existingTransaction.type;
      if (transactionType !== category.type) {
        throw new Error(
          `Cannot assign ${transactionType} transaction to ${category.type} category`
        );
      }
    }

    // If updating type, validate against category
    if (data.type && data.type !== existingTransaction.type) {
      const categoryId = data.categoryId || existingTransaction.categoryId;
      const category = await prisma.category.findFirst({
        where: { id: categoryId, userId },
      });

      if (category && data.type !== category.type) {
        throw new Error(
          `Cannot change transaction type to ${data.type} for ${category.type} category`
        );
      }
    }

    // Validate date is not in future
    if (data.date && data.date > new Date()) {
      throw new Error('Transaction date cannot be in the future');
    }

    const updatedTransaction = await prisma.transaction.update({
      where: { id: transactionId },
      data: {
        ...(data.amount !== undefined && { amount: data.amount }),
        ...(data.description && { description: data.description }),
        ...(data.type && { type: data.type }),
        ...(data.date && { date: data.date }),
        ...(data.categoryId && { categoryId: data.categoryId }),
        ...(data.notes && { notes: data.notes }),
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            color: true,
            icon: true,
            type: true,
          },
        },
      },
    });

    return updatedTransaction;
  }

  async deleteTransaction(
    userId: string,
    transactionId: string
  ): Promise<void> {
    // Check if transaction exists and belongs to user
    const transaction = await this.getTransactionById(userId, transactionId);

    // Delete receipt file if exists
    if (transaction.receiptUrl) {
      try {
        const filePath = path.join(
          process.cwd(),
          'uploads',
          'receipts',
          path.basename(transaction.receiptUrl)
        );

        await fs.unlink(filePath);
      } catch (error) {
        // Log error but don't fail deletion if file doesn't exist
        console.warn(`Failed to delete receipt file: ${error}`);
      }
    }

    // Delete transaction from database
    await prisma.transaction.delete({
      where: { id: transactionId },
    });
  }

  async updateTransactionReceipt(
    userId: string,
    transactionId: string,
    receiptUrl: string
  ): Promise<TransactionWithCategory> {
    // Check if transaction exists and belongs to user
    await this.getTransactionById(userId, transactionId);

    const updatedTransaction = await prisma.transaction.update({
      where: { id: transactionId },
      data: { receiptUrl },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            color: true,
            icon: true,
            type: true,
          },
        },
      },
    });

    return updatedTransaction;
  }

  async deleteTransactionReceipt(
    userId: string,
    transactionId: string
  ): Promise<TransactionWithCategory> {
    // Check if transaction exists and belongs to user
    const transaction = await this.getTransactionById(userId, transactionId);

    if (!transaction.receiptUrl) {
      throw new Error('Transaction does not have a receipt');
    }

    // Delete file from filesystem
    try {
      const filePath = path.join(
        process.cwd(),
        'uploads',
        'receipts',
        path.basename(transaction.receiptUrl)
      );

      await fs.unlink(filePath);
    } catch (error) {
      // Log error but don't fail deletion if file doesn't exist
      console.warn(`Failed to delete receipt file: ${error}`);
    }

    // Update transaction to remove receipt URL
    const updatedTransaction = await prisma.transaction.update({
      where: { id: transactionId },
      data: { receiptUrl: null },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            color: true,
            icon: true,
            type: true,
          },
        },
      },
    });

    return updatedTransaction;
  }
}

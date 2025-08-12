import { Request, Response, NextFunction } from 'express';
import { TransactionService } from './transaction.service';
import { ApiResponse } from '@/shared/response';
import { getFileUrl } from '@/shared/utils/file.util';

export class TransactionController {
  constructor(private transactionService: TransactionService) {}

  createTransaction = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const transaction = await this.transactionService.createTransaction(
        req.userId!,
        req.body
      );
      ApiResponse.created(res, 'Transaction created successfully', transaction);
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Transaction creation failed';

      if (
        errorMessage.includes('not found') ||
        errorMessage.includes('does not belong')
      ) {
        ApiResponse.notFound(res, errorMessage);
      } else if (
        errorMessage.includes('type mismatch') ||
        errorMessage.includes('future')
      ) {
        ApiResponse.badRequest(res, errorMessage);
      } else {
        ApiResponse.badRequest(res, errorMessage);
      }
    }
  };

  getTransactions = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const filters = req.query as any; // Will be validated by Zod later
      const result = await this.transactionService.getTransactions(
        req.userId!,
        filters
      );
      ApiResponse.success(
        res,
        'Transactions retrieved successfully',
        result.data,
        200,
        result.meta
      );
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to get transactions';

      if (
        errorMessage.includes('not found') ||
        errorMessage.includes('does not belong')
      ) {
        ApiResponse.notFound(res, errorMessage);
      } else {
        ApiResponse.badRequest(res, errorMessage);
      }
    }
  };

  getTransactionById = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const transaction = await this.transactionService.getTransactionById(
        req.userId!,
        req.params.id
      );
      ApiResponse.success(
        res,
        'Transaction retrieved successfully',
        transaction
      );
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to get transaction';

      if (errorMessage.includes('not found')) {
        ApiResponse.notFound(res, errorMessage);
      } else {
        ApiResponse.badRequest(res, errorMessage);
      }
    }
  };

  updateTransaction = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const transaction = await this.transactionService.updateTransaction(
        req.userId!,
        req.params.id,
        req.body
      );
      ApiResponse.success(res, 'Transaction updated successfully', transaction);
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Transaction update failed';

      if (errorMessage.includes('not found')) {
        ApiResponse.notFound(res, errorMessage);
      } else if (
        errorMessage.includes('type') ||
        errorMessage.includes('future')
      ) {
        ApiResponse.badRequest(res, errorMessage);
      } else {
        ApiResponse.badRequest(res, errorMessage);
      }
    }
  };

  deleteTransaction = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      await this.transactionService.deleteTransaction(
        req.userId!,
        req.params.id
      );
      ApiResponse.success(res, 'Transaction deleted successfully');
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Transaction deletion failed';

      if (errorMessage.includes('not found')) {
        ApiResponse.notFound(res, errorMessage);
      } else {
        ApiResponse.badRequest(res, errorMessage);
      }
    }
  };

  // File upload methods will be added after we setup multer middleware
  uploadReceipt = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.file) {
        ApiResponse.badRequest(res, 'No file uploaded');
        return;
      }

      // Generate file URL
      const receiptUrl = getFileUrl(req.file.filename);

      // Update transaction with receipt URL
      const transaction =
        await this.transactionService.updateTransactionReceipt(
          req.userId!,
          req.params.id,
          receiptUrl
        );

      ApiResponse.success(res, 'Receipt uploaded successfully', transaction);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Receipt upload failed';

      if (errorMessage.includes('not found')) {
        ApiResponse.notFound(res, errorMessage);
      } else {
        ApiResponse.badRequest(res, errorMessage);
      }
    }
  };

  deleteReceipt = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const transaction =
        await this.transactionService.deleteTransactionReceipt(
          req.userId!,
          req.params.id
        );

      ApiResponse.success(res, 'Receipt deleted successfully', transaction);
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Receipt deletion failed';

      if (errorMessage.includes('not found')) {
        ApiResponse.notFound(res, errorMessage);
      } else if (errorMessage.includes('does not have')) {
        ApiResponse.badRequest(res, errorMessage);
      } else {
        ApiResponse.badRequest(res, errorMessage);
      }
    }
  };
}

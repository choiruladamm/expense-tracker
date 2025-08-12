import { Router } from 'express';
import { TransactionService } from './transaction.service';
import { TransactionController } from './transaction.controller';
import { authMiddleware } from '../auth/auth.middleware';
import { uploadReceipt } from '@/shared/utils/file.util';

const router = Router();

// Dependency injection
const transactionService = new TransactionService();
const transactionController = new TransactionController(transactionService);

// All routes require authentication
router.use(authMiddleware);

// Basic CRUD routes
router.get('/', transactionController.getTransactions);
router.post('/', transactionController.createTransaction);
router.get('/:id', transactionController.getTransactionById);
router.put('/:id', transactionController.updateTransaction);
router.delete('/:id', transactionController.deleteTransaction);

// File upload routes
router.post('/:id/receipt', uploadReceipt, transactionController.uploadReceipt);
router.delete('/:id/receipt', transactionController.deleteReceipt);

export default router;
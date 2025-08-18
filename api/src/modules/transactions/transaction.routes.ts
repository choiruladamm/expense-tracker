import { Router } from 'express';
import { TransactionService } from './transaction.service';
import { TransactionController } from './transaction.controller';
import { authMiddleware } from '../auth/auth.middleware';
import { uploadReceipt } from '@/shared/utils/file.util';
import { validateDto, validateQuery } from '@/shared/middlewares/validation.middleware';
import { CreateTransactionSchema, TransactionQuerySchema, UpdateTransactionSchema } from './transaction.dto';

const router = Router();

// Dependency injection
const transactionService = new TransactionService();
const transactionController = new TransactionController(transactionService);

// All routes require authentication
router.use(authMiddleware);

// Basic CRUD routes
router.get('/', validateQuery(TransactionQuerySchema), transactionController.getTransactions);
router.post('/', validateDto(CreateTransactionSchema), transactionController.createTransaction);
router.get('/:id', transactionController.getTransactionById);
router.put('/:id', validateDto(UpdateTransactionSchema), transactionController.updateTransaction);
router.delete('/:id', transactionController.deleteTransaction);

// File upload routes
router.post('/:id/receipt', uploadReceipt, transactionController.uploadReceipt);
router.delete('/:id/receipt', transactionController.deleteReceipt);

export default router;
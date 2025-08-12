import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDatabase } from './shared/config/database';
import path from 'path';

// routes
import authRoutes from './modules/auth/auth.routes';
import categoryRoutes from './modules/categories/category.routes';
import transactionRoutes from './modules/transactions/transaction.routes';
import analyticsRoutes from './modules/analytics/analytics.routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

connectDatabase();

// middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files for uploaded receipts
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/analytics', analyticsRoutes);

// health check
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'Expense Tracker API is healthy',
    timestamp: new Date().toISOString(),
  });
});

// test route
app.get('/api/test', (req, res) => {
  res.json({
    success: true,
    message: 'API is working!',
    version: '1.0.0',
  });
});

app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📚 Health check: http://localhost:${PORT}/health`);
  console.log(`🔐 Auth endpoints: /api/auth/*`);
  console.log(`📁 Categories: /api/categories/*`);
  console.log(`💰 Transactions: /api/transactions/*`);
  console.log(`📂 File uploads: /uploads/*`);
  console.log(`📊 Analytics: /api/analytics/*`);
});

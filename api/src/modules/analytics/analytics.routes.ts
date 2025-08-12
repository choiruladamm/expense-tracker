import { Router } from 'express';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsService } from './analytics.service';
import { authMiddleware } from '../auth/auth.middleware';

const router = Router();

// Dependency injection
const analyticsService = new AnalyticsService();
const analyticsController = new AnalyticsController(analyticsService);

// All routes require authentication
router.use(authMiddleware);

// Analytics routes
router.get('/summary', analyticsController.getSummary);
router.get('/monthly/:year', analyticsController.getMonthlyBreakdown);
router.get('/categories', analyticsController.getCategoryAnalysis);
router.get('/insights', analyticsController.getBasicInsights);

export default router;
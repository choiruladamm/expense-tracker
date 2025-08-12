import { ApiResponse } from '@/shared/response';
import { AnalyticsService } from './analytics.service';
import { Request, Response, NextFunction } from 'express';

export class AnalyticsController {
  constructor(private analyticsService: AnalyticsService) {}

  getSummary = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { month, year } = req.query;

      const summary = await this.analyticsService.getSummary(
        req.userId!,
        month ? Number(month) : undefined,
        year ? Number(year) : undefined
      );

      ApiResponse.success(
        res,
        'Analytics summary retrieved successfully',
        summary
      );
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : 'Failed to get analytics summary';
      ApiResponse.badRequest(res, errorMessage);
    }
  };

  getMonthlyBreakdown = async (
    req: Request<{ year: string }>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const year = Number(req.params.year);

      if (year < 2020 || year > 2030) {
        ApiResponse.badRequest(res, 'Year must be between 2020 and 2030');
        return;
      }

      const monthlyData = await this.analyticsService.getMonthlyBreakdown(
        req.userId!,
        year
      );

      ApiResponse.success(
        res,
        'Monthly breakdown retrieved successfully',
        monthlyData
      );
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : 'Failed to get monthly breakdown';
      ApiResponse.badRequest(res, errorMessage);
    }
  };

  getCategoryAnalysis = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const categoryAnalysis = await this.analyticsService.getCategoryAnalysis(
        req.userId!
      );

      ApiResponse.success(
        res,
        'Category analysis retrieved successfully',
        categoryAnalysis
      );
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : 'Failed to get category analysis';
      ApiResponse.badRequest(res, errorMessage);
    }
  };

  getBasicInsights = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const insights = await this.analyticsService.getBasicInsights(
        req.userId!
      );

      ApiResponse.success(
        res,
        'Basic insights retrieved successfully',
        insights
      );
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to get basic insights';
      ApiResponse.badRequest(res, errorMessage);
    }
  };
}

import { ApiResponse } from '@/shared/response';
import { LoginDto, RegisterDto } from './auth.dto';
import { AuthService } from './auth.service';
import { Request, Response, NextFunction } from 'express';
import { MockDataGenerator } from '@/shared/utils/mock-data.util';

export class AuthController {
  constructor(private authService: AuthService) {}

  register = async (
    req: Request<{}, unknown, RegisterDto>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const result = await this.authService.register(req.body);

      ApiResponse.created(res, 'Registration successful', result);
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Registration failed';

      if (errorMessage.includes('already registered')) {
        ApiResponse.conflict(res, errorMessage);
      } else {
        ApiResponse.badRequest(res, errorMessage);
      }
    }
  };

  login = async (
    req: Request<{}, unknown, LoginDto>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const result = await this.authService.login(req.body);

      ApiResponse.success(res, 'Login successful', result);
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Login failed';
      ApiResponse.unauthorized(res, errorMessage);
    }
  };

  refreshToken = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        ApiResponse.badRequest(res, 'Refresh token is required');
        return;
      }

      const tokens = await this.authService.refreshToken(refreshToken);
      ApiResponse.success(res, 'Refresh token refreshed successfully', tokens);
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Token refresh failed';

      if (
        errorMessage.includes('Invalid') ||
        errorMessage.includes('expired') ||
        errorMessage.includes('not found')
      ) {
        ApiResponse.unauthorized(res, errorMessage);
      } else {
        ApiResponse.badRequest(res, errorMessage);
      }
    }
  };

  logout = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        ApiResponse.badRequest(res, 'Refresh token is required');
        return;
      }

      await this.authService.logout(refreshToken);
      ApiResponse.success(res, 'Logged out successfully');
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Logout failed';
      ApiResponse.badRequest(res, errorMessage);
    }
  };

  changePassword = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      await this.authService.changePassword(req.userId!, req.body);
      ApiResponse.success(res, 'Password changed successfully');
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Password change failed';

      if (errorMessage.includes('Current password is incorrect')) {
        ApiResponse.badRequest(res, errorMessage);
      } else if (errorMessage.includes('User not found')) {
        ApiResponse.notFound(res, errorMessage);
      } else if (errorMessage.includes('must be different')) {
        ApiResponse.badRequest(res, errorMessage);
      } else {
        ApiResponse.badRequest(res, errorMessage);
      }
    }
  };

  profile = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const user = await this.authService.getProfile(req.userId!);
      ApiResponse.success(res, 'Profile retrieved successfully', user);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to get profile';
      ApiResponse.notFound(res, errorMessage);
    }
  };

  generateMockData = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const count = Number(req.query.count) || 100;
      await MockDataGenerator.generateMockData(req.userId!, count);

      ApiResponse.success(
        res,
        `Generated ${count} mock transactions successfully`
      );
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Mock data generation failed';
      ApiResponse.badRequest(res, errorMessage);
    }
  };

  clearMockData = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      await MockDataGenerator.clearUserTransactions(req.userId!);
      ApiResponse.success(res, 'Cleared all transactions successfully');
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Clear data failed';
      ApiResponse.badRequest(res, errorMessage);
    }
  };
}

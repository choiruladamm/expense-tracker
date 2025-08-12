import { Request, Response, NextFunction } from 'express';
import * as jwt from 'jsonwebtoken';
import { ApiResponse } from '../../shared/response';

interface JwtPayload {
  userId: string;
}

export const authMiddleware = (
  req: Request & { userId?: string },
  res: Response,
  next: NextFunction
): void => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      ApiResponse.unauthorized(res, 'Access token required');
      return;
    }

    const token = authHeader.replace('Bearer ', '');

    const decoded = jwt.verify(
      token, 
      process.env.JWT_SECRET as any
    ) as JwtPayload;

    req.userId = decoded.userId;
    next();
  } catch (error) {
    ApiResponse.unauthorized(res, 'Invalid or expired token');
  }
};
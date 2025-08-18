// src/shared/middlewares/validation.middleware.ts
import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { ApiResponse } from '../response';
import { ValidationError } from '../response/types';

const mapZodValueToSafe = (value: unknown): string | number | boolean | null => {
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return value;
  }
  if (value === null || value === undefined) {
    return null;
  }
  return String(value); // Convert objects/arrays to string
};

export const validateDto = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      // Validate and transform request body
      const validated = schema.parse(req.body);
      req.body = validated; // Replace with validated data
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        // Format Zod validation errors
        const validationErrors: ValidationError[] = error.issues.map(err => ({
          field: err.path.join('.'),
          message: err.message,
          receivedValue: mapZodValueToSafe(req.body[err.path[0]])
        }));

        ApiResponse.validationError(res, 'Validation failed', validationErrors);
      } else {
        ApiResponse.badRequest(res, 'Invalid request data');
      }
    }
  };
};

export const validateQuery = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const validated = schema.parse(req.query);
      (req as any).query = validated; // Type assertion to avoid ParsedQs conflict
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const validationErrors: ValidationError[] = error.issues.map(err => ({
          field: err.path.map(String).join('.'), 
          message: err.message,
          receivedValue: mapZodValueToSafe((req.query as any)[String(err.path[0])]) 
        }));

        ApiResponse.validationError(res, 'Query validation failed', validationErrors);
      } else {
        ApiResponse.badRequest(res, 'Invalid query parameters');
      }
    }
  };
};
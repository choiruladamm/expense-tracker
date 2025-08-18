import { Response } from 'express';
import { ApiResponseType, PaginationMeta, ValidationError } from './types';

export class ApiResponse {
  static success<T>(
    res: Response,
    message: string,
    data?: T,
    statusCode: number = 200,
    meta?: PaginationMeta
  ): Response<ApiResponseType<T>> {
    const response: ApiResponseType<T> = {
      success: true,
      message,
      ...(data !== undefined && { data }),
      ...(meta && { meta }),
    };

    return res.status(statusCode).json(response);
  }

  static created<T>(
    res: Response,
    message: string,
    data?: T
  ): Response<ApiResponseType<T>> {
    return this.success(res, message, data, 201);
  }

  static error(
    res: Response,
    message: string,
    statusCode: number = 500,
    errors?: ValidationError[] | Record<string, string> | string[]
  ): Response<ApiResponseType<never>> {
    const response: ApiResponseType<never> = {
      success: false,
      message,
      ...(errors && { errors }),
    };

    return res.status(statusCode).json(response);
  }

  static badRequest(
    res: Response,
    message: string,
    errors?: ValidationError[] | Record<string, string> | string[]
  ): Response<ApiResponseType<never>> {
    return this.error(res, message, 400, errors);
  }

  static unauthorized(
    res: Response,
    message: string
  ): Response<ApiResponseType<never>> {
    return this.error(res, message, 401);
  }

  static notFound(
    res: Response,
    message: string
  ): Response<ApiResponseType<never>> {
    return this.error(res, message, 404);
  }

  static conflict(
    res: Response,
    message: string
  ): Response<ApiResponseType<never>> {
    return this.error(res, message, 409);
  }

  static validationError(
    res: Response,
    message: string,
    errors: ValidationError[]
  ): Response<ApiResponseType<never>> {
    return this.error(res, message, 422, errors);
  }
}
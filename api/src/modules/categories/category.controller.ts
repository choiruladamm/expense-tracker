import { NextFunction, Request, Response } from 'express';
import { CategoryService } from './category.service';
import { ApiResponse } from '@/shared/response';

export class CategoryController {
  constructor(private categoryService: CategoryService) {}

  createCategory = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const category = await this.categoryService.createCategory(
        req.userId!,
        req.body
      );
      ApiResponse.created(res, 'Category created successfully', category);
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Category creation failed';

      if (errorMessage.includes('already exists')) {
        ApiResponse.conflict(res, errorMessage);
      } else {
        ApiResponse.badRequest(res, errorMessage);
      }
    }
  };

  getCategories = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const categories = await this.categoryService.getUserCategories(
        req.userId!
      );
      ApiResponse.success(res, 'Categories retrieved successfully', categories);
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : 'Failed to get categories';
      ApiResponse.badRequest(res, errorMessage);
    }
  };

  getCategoryById = async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const category = await this.categoryService.getCategoryById(
        req.userId!,
        req.params.id
      );
      ApiResponse.success(res, 'Category retrieved successfully', category);
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to get category';

      if (errorMessage.includes('not found')) {
        ApiResponse.notFound(res, errorMessage);
      } else {
        ApiResponse.badRequest(res, errorMessage);
      }
    }
  };

  updateCategory = async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const category = await this.categoryService.updateCategory(
        req.userId!,
        req.params.id,
        req.body
      );
      ApiResponse.success(res, 'Category updated successfully', category);
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Category update failed';

      if (errorMessage.includes('not found')) {
        ApiResponse.notFound(res, errorMessage);
      } else if (errorMessage.includes('already exists')) {
        ApiResponse.conflict(res, errorMessage);
      } else {
        ApiResponse.badRequest(res, errorMessage);
      }
    }
  };

  deleteCategory = async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      await this.categoryService.deleteCategory(req.userId!, req.params.id);
      ApiResponse.success(res, 'Category deleted successfully');
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Category deletion failed';

      if (errorMessage.includes('not found')) {
        ApiResponse.notFound(res, errorMessage);
      } else if (errorMessage.includes('existing transactions')) {
        ApiResponse.badRequest(res, errorMessage);
      } else {
        ApiResponse.badRequest(res, errorMessage);
      }
    }
  };
}

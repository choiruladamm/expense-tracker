import { Router } from 'express';
import { CategoryController } from './category.controller';
import { CategoryService } from './category.service';
import { authMiddleware } from '../auth/auth.middleware';
import { CreateCategorySchema, UpdateCategorySchema } from './category.dto';
import { validateDto } from '@/shared/middlewares/validation.middleware';

const router = Router();

// dependency injection
const categoryService = new CategoryService();
const categoryController = new CategoryController(categoryService);

router.use(authMiddleware);

router.get('/', categoryController.getCategories);
router.post('/', validateDto(CreateCategorySchema), categoryController.createCategory);
router.get('/:id', categoryController.getCategoryById);
router.put('/:id', validateDto(UpdateCategorySchema), categoryController.updateCategory);
router.delete('/:id', categoryController.deleteCategory);

export default router;

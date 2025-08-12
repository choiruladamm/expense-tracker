import { prisma } from '@/shared/config/database';
import { CreateCategoryDto, UpdateCategoryDto } from './category.dto';

export class CategoryService {
  async createCategory(userId: string, data: CreateCategoryDto) {
    const existingCategory = await prisma.category.findFirst({
      where: {
        userId,
        name: data.name,
      },
    });

    if (existingCategory) {
      throw new Error('Category already exists');
    }

    return await prisma.category.create({
      data: {
        ...data,
        userId,
      },
    });
  }

  async getUserCategories(userId: string) {
    return await prisma.category.findMany({
      where: { userId },
      orderBy: [
        { type: 'asc' }, // EXPENSE first, then INCOME
        { name: 'asc' },
      ],
    });
  }

  async getCategoryById(userId: string, categoryId: string) {
    const category = await prisma.category.findFirst({
      where: {
        id: categoryId,
        userId,
      },
    });

    if (!category) {
      throw new Error('Category not found');
    }

    return category;
  }

  async updateCategory(
    userId: string,
    categoryId: string,
    data: UpdateCategoryDto
  ) {
    // Check if category exists and belongs to user
    await this.getCategoryById(userId, categoryId);

    if (data.name) {
      const existingCategory = await prisma.category.findFirst({
        where: {
          userId,
          name: data.name,
          id: {
            not: categoryId,
          },
        },
      });

      if (existingCategory) {
        throw new Error('Category already exists');
      }
    }

    return await prisma.category.update({
      where: { id: categoryId },
      data,
    });
  }

  async deleteCategory(userId: string, categoryId: string) {
    await this.getCategoryById(userId, categoryId);

    // check if category has transactions
    const transactionCount = await prisma.transaction.count({
      where: { categoryId },
    });

    if (transactionCount > 0) {
      throw new Error('Cannot delete category with existing transactions');
    }

    await prisma.category.delete({
      where: { id: categoryId },
    });
  }
}

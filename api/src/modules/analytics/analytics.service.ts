import { prisma } from '@/shared/config/database';
import {
  AnalyticsSummary,
  BasicInsights,
  CategoryAnalysis,
  MonthlyBreakdown,
} from './analytics.types';

export class AnalyticsService {
  async getSummary(
    userId: string,
    month?: number,
    year?: number
  ): Promise<AnalyticsSummary> {
    const currentDate = new Date();
    const targetMonth = month || currentDate.getMonth() + 1;
    const targetYear = year || currentDate.getFullYear();

    // Get first and last day of the month
    const firstDay = new Date(targetYear, targetMonth - 1, 1);
    const lastDay = new Date(targetYear, targetMonth, 0, 23, 59, 59, 999);

    // Get transactions for the period
    const transactions = await prisma.transaction.findMany({
      where: {
        userId,
        date: {
          gte: firstDay,
          lte: lastDay,
        },
      },
    });

    // Calculate summary
    const totalIncome = transactions
      .filter((t) => t.type === 'INCOME')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalExpense = transactions
      .filter((t) => t.type === 'EXPENSE')
      .reduce((sum, t) => sum + t.amount, 0);

    const netIncome = totalIncome - totalExpense;
    const transactionCount = transactions.length;
    const avgTransactionAmount =
      transactionCount > 0
        ? (totalIncome + totalExpense) / transactionCount
        : 0;

    return {
      totalIncome,
      totalExpense,
      netIncome,
      transactionCount,
      avgTransactionAmount: Math.round(avgTransactionAmount),
      period: {
        from: firstDay,
        to: lastDay,
      },
    };
  }

  async getMonthlyBreakdown(
    userId: string,
    year: number
  ): Promise<MonthlyBreakdown[]> {
    const monthNames = [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ];

    const monthlyData: MonthlyBreakdown[] = [];

    for (let month = 1; month < 12; month++) {
      const firstDay = new Date(year, month - 1, 1);
      const lastDay = new Date(year, month, 0, 23, 59, 59, 999);

      const transactions = await prisma.transaction.findMany({
        where: {
          userId,
          date: {
            gte: firstDay,
            lte: lastDay,
          },
        },
      });

      const income = transactions
        .filter((t) => t.type === 'INCOME')
        .reduce((sum, t) => sum + t.amount, 0);

      const expense = transactions
        .filter((t) => t.type === 'EXPENSE')
        .reduce((sum, t) => sum + t.amount, 0);

      monthlyData.push({
        month,
        year,
        monthName: monthNames[month - 1],
        income,
        expense,
        net: income - expense,
        transactionCount: transactions.length,
      });
    }

    return monthlyData;
  }

  async getCategoryAnalysis(userId: string): Promise<{
    expense: CategoryAnalysis[];
    income: CategoryAnalysis[];
  }> {
    // Get all transactions with categories for current year
    const currentYear = new Date().getFullYear();
    const yearStart = new Date(currentYear, 0, 1);
    const yearEnd = new Date(currentYear, 11, 31, 23, 59, 59, 999);

    const transactions = await prisma.transaction.findMany({
      where: {
        userId,
        date: {
          gte: yearStart,
          lte: yearEnd,
        },
      },
      include: {
        category: true,
      },
    });

    // Group by category and type
    const categoryMap = new Map<
      string,
      {
        category: any;
        transactions: any[];
        totalAmount: number;
        type: 'INCOME' | 'EXPENSE';
      }
    >();

    transactions.forEach((transaction) => {
      const key = `${transaction.categoryId}-${transaction.type}`;

      if (!categoryMap.has(key)) {
        categoryMap.set(key, {
          category: transaction.category,
          transactions: [],
          totalAmount: 0,
          type: transaction.type,
        });
      }

      const categoryData = categoryMap.get(key)!;
      categoryData.transactions.push(transaction);
      categoryData.totalAmount += transaction.amount;
    });

    // Calculate totals for percentage
    const totalExpense = Array.from(categoryMap.values())
      .filter((c) => c.type === 'EXPENSE')
      .reduce((sum, c) => sum + c.totalAmount, 0);

    const totalIncome = Array.from(categoryMap.values())
      .filter((c) => c.type === 'INCOME')
      .reduce((sum, c) => sum + c.totalAmount, 0);

    // Convert to CategoryAnalysis format
    const expenseCategories: CategoryAnalysis[] = [];
    const incomeCategories: CategoryAnalysis[] = [];

    categoryMap.forEach((data) => {
      const analysis: CategoryAnalysis = {
        categoryId: data.category.id,
        categoryName: data.category.name,
        categoryColor: data.category.color,
        categoryIcon: data.category.icon,
        totalAmount: data.totalAmount,
        percentage:
          data.type === 'EXPENSE'
            ? totalExpense > 0
              ? (data.totalAmount / totalExpense) * 100
              : 0
            : totalIncome > 0
            ? (data.totalAmount / totalIncome) * 100
            : 0,
        transactionCount: data.transactions.length,
        avgAmount: Math.round(data.totalAmount / data.transactions.length),
        type: data.type,
      };

      if (data.type === 'EXPENSE') {
        expenseCategories.push(analysis);
      } else {
        incomeCategories.push(analysis);
      }
    });

    // Sort by total amount descending
    expenseCategories.sort((a, b) => b.totalAmount - a.totalAmount);
    incomeCategories.sort((a, b) => b.totalAmount - a.totalAmount);

    return {
      expense: expenseCategories,
      income: incomeCategories,
    };
  }

  async getBasicInsights(userId: string): Promise<BasicInsights> {
    const currentYear = new Date().getFullYear();
    const yearStart = new Date(currentYear, 0, 1);
    const yearEnd = new Date(currentYear, 11, 31, 23, 59, 59, 999);

    // Get category analysis
    const categoryAnalysis = await this.getCategoryAnalysis(userId);

    // Get largest transaction
    const largestTransaction = await prisma.transaction.findFirst({
      where: {
        userId,
        date: {
          gte: yearStart,
          lte: yearEnd,
        },
      },
      orderBy: {
        amount: 'desc',
      },
    });

     // Calculate daily average spending (expenses only)
     const totalExpense = categoryAnalysis.expense.reduce((sum, cat) => sum + cat.totalAmount, 0);
     const daysInYear = Math.ceil((yearEnd.getTime() - yearStart.getTime()) / (1000 * 60 * 60 * 24));
     const avgDailySpending = Math.round(totalExpense / daysInYear);

     return {
      topExpenseCategory: categoryAnalysis.expense[0] || null,
      topIncomeCategory: categoryAnalysis.income[0] || null,
      largestTransaction: largestTransaction ? {
        id: largestTransaction.id,
        amount: largestTransaction.amount,
        description: largestTransaction.description,
        date: largestTransaction.date,
        type: largestTransaction.type,
      } : null,
      avgDailySpending: avgDailySpending,
      totalCategories: categoryAnalysis.expense.length + categoryAnalysis.income.length
     }
  }
}

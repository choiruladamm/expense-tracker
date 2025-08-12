export interface AnalyticsSummary {
  totalIncome: number;
  totalExpense: number;
  netIncome: number;
  transactionCount: number;
  avgTransactionAmount: number;
  period: {
    from: Date;
    to: Date;
  };
}

export interface MonthlyBreakdown {
  month: number;
  year: number;
  monthName: string;
  income: number;
  expense: number;
  net: number;
  transactionCount: number;
}

export interface CategoryAnalysis {
  categoryId: string;
  categoryName: string;
  categoryColor: string;
  categoryIcon: string | null;
  totalAmount: number;
  percentage: number;
  transactionCount: number;
  avgAmount: number;
  type: 'INCOME' | 'EXPENSE';
}

export interface BasicInsights {
  topExpenseCategory: CategoryAnalysis | null;
  topIncomeCategory: CategoryAnalysis | null;
  largestTransaction: {
    id: string;
    amount: number;
    description: string;
    date: Date;
    type: 'INCOME' | 'EXPENSE';
  } | null;
  avgDailySpending: number;
  totalCategories: number;
}
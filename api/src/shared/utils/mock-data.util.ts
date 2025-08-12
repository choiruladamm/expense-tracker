import { prisma } from '../config/database';

interface MockTransactionData {
  amount: number;
  description: string;
  type: 'INCOME' | 'EXPENSE';
  categoryId: string;
  date: Date;
  notes?: string;
}

export class MockDataGenerator {
  private static readonly EXPENSE_CATEGORIES = [
    {
      name: 'Food & Dining',
      descriptions: [
        'Lunch at restaurant', 'Coffee and pastry', 'Grocery shopping',
        'Dinner with family', 'Fast food takeout', 'Birthday cake',
        'Breakfast at cafe', 'Pizza delivery', 'Bubble tea', 'Snacks'
      ],
      amountRange: [15000, 150000]
    },
    {
      name: 'Transportation',
      descriptions: [
        'Uber ride', 'Grab to office', 'Bus ticket', 'Train ticket',
        'Taxi fare', 'Motorcycle taxi', 'Parking fee', 'Toll road',
        'Gas station', 'Car maintenance'
      ],
      amountRange: [10000, 200000]
    },
    {
      name: 'Entertainment',
      descriptions: [
        'Movie tickets', 'Concert tickets', 'Gaming subscription',
        'Netflix subscription', 'Spotify premium', 'Book purchase',
        'Museum ticket', 'Karaoke night', 'Bowling', 'Arcade games'
      ],
      amountRange: [25000, 300000]
    },
    {
      name: 'Shopping',
      descriptions: [
        'Clothes shopping', 'Electronics purchase', 'Phone accessories',
        'Home decor', 'Skincare products', 'Shoes', 'Bag purchase',
        'Gadget accessories', 'Stationery', 'Online shopping'
      ],
      amountRange: [50000, 1000000]
    },
    {
      name: 'Health & Fitness',
      descriptions: [
        'Doctor consultation', 'Pharmacy medicine', 'Gym membership',
        'Yoga class', 'Dental checkup', 'Vitamins', 'Health insurance',
        'Massage therapy', 'Eye checkup', 'Medical test'
      ],
      amountRange: [30000, 500000]
    }
  ];

  private static readonly INCOME_CATEGORIES = [
    {
      name: 'Salary',
      descriptions: [
        'Monthly salary', 'Overtime pay', 'Bonus payment',
        'Performance bonus', 'Annual bonus', 'Salary adjustment'
      ],
      amountRange: [3000000, 15000000]
    },
    {
      name: 'Freelance',
      descriptions: [
        'Web development project', 'Design consultation', 'Writing project',
        'Photography session', 'Tutoring fee', 'Consulting work'
      ],
      amountRange: [500000, 5000000]
    },
    {
      name: 'Investment',
      descriptions: [
        'Stock dividend', 'Investment return', 'Crypto profit',
        'Mutual fund return', 'Bond interest', 'Property rent'
      ],
      amountRange: [100000, 2000000]
    }
  ];

  public static async generateMockData(userId: string, count: number = 100): Promise<void> {
    console.log(`🎭 Generating ${count} mock transactions for user ${userId}...`);

    // Get user's categories
    const userCategories = await prisma.category.findMany({
      where: { userId }
    });

    if (userCategories.length === 0) {
      console.log('❌ No categories found. Please create categories first.');
      return;
    }

    const expenseCategories = userCategories.filter(cat => cat.type === 'EXPENSE');
    const incomeCategories = userCategories.filter(cat => cat.type === 'INCOME');

    const mockTransactions: MockTransactionData[] = [];

    // Generate transactions
    for (let i = 0; i < count; i++) {
      const isIncome = Math.random() < 0.2; // 20% income, 80% expense (realistic)
      
      if (isIncome && incomeCategories.length > 0) {
        // Generate income transaction
        const category = this.getRandomElement(incomeCategories);
        const categoryTemplate = this.INCOME_CATEGORIES.find(t => 
          category.name.toLowerCase().includes(t.name.toLowerCase())
        ) || this.INCOME_CATEGORIES[0];

        mockTransactions.push({
          amount: this.getRandomAmount(categoryTemplate.amountRange[0], categoryTemplate.amountRange[1]),
          description: this.getRandomElement(categoryTemplate.descriptions),
          type: 'INCOME',
          categoryId: category.id,
          date: this.getRandomDate(),
          notes: Math.random() < 0.3 ? 'Generated mock data' : undefined
        });
      } else if (expenseCategories.length > 0) {
        // Generate expense transaction
        const category = this.getRandomElement(expenseCategories);
        const categoryTemplate = this.EXPENSE_CATEGORIES.find(t => 
          category.name.toLowerCase().includes(t.name.toLowerCase())
        ) || this.EXPENSE_CATEGORIES[0];

        mockTransactions.push({
          amount: this.getRandomAmount(categoryTemplate.amountRange[0], categoryTemplate.amountRange[1]),
          description: this.getRandomElement(categoryTemplate.descriptions),
          type: 'EXPENSE',
          categoryId: category.id,
          date: this.getRandomDate(),
          notes: Math.random() < 0.2 ? 'Auto-generated transaction' : undefined
        });
      }
    }

    // Batch insert transactions
    const batchSize = 20;
    for (let i = 0; i < mockTransactions.length; i += batchSize) {
      const batch = mockTransactions.slice(i, i + batchSize);
      
      await prisma.transaction.createMany({
        data: batch.map(transaction => ({
          ...transaction,
          userId
        }))
      });
      
      console.log(`✅ Created batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(mockTransactions.length / batchSize)}`);
    }

    console.log(`🎉 Successfully generated ${mockTransactions.length} mock transactions!`);
  }

  private static getRandomElement<T>(array: T[]): T {
    return array[Math.floor(Math.random() * array.length)];
  }

  private static getRandomAmount(min: number, max: number): number {
    const amount = Math.floor(Math.random() * (max - min + 1)) + min;
    // Round to nearest 1000 for realistic amounts
    return Math.round(amount / 1000) * 1000;
  }

  private static getRandomDate(): Date {
    const now = new Date();
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 6, 1);
    const randomTime = sixMonthsAgo.getTime() + Math.random() * (now.getTime() - sixMonthsAgo.getTime());
    return new Date(randomTime);
  }

  // Quick method to clear all user transactions (for testing)
  public static async clearUserTransactions(userId: string): Promise<void> {
    await prisma.transaction.deleteMany({
      where: { userId }
    });
    console.log(`🗑️ Cleared all transactions for user ${userId}`);
  }
}
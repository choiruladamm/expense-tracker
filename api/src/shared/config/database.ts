import { PrismaClient } from '../../../generated/prisma'

export const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error'],
});

// test connection
export const connectDatabase = async () => {
  try {
    await prisma.$connect();
    console.log('✅ Database connected successfully');
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    process.exit(1);
  }
};

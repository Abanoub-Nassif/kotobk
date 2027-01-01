import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// قراءة رابط قاعدة البيانات من متغيرات البيئة
let databaseUrl = process.env.DATABASE_URL || '';

// إضافة حد الاتصالات برمجياً لتجنب مشكلة الـ FATAL: too many connections
if (databaseUrl && !databaseUrl.includes('connection_limit')) {
  databaseUrl += databaseUrl.includes('?') ? '&connection_limit=1' : '?connection_limit=1';
}
if (databaseUrl && !databaseUrl.includes('pool_timeout')) {
  databaseUrl += '&pool_timeout=20';
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasources: {
      db: {
        url: databaseUrl,
      },
    },
    log: process.env.NODE_ENV === 'development' ? ['query'] : ['error'],
  })

// نخزّن العميل عالميًا في الإنتاج كمان: Next بيبني bundles منفصلة لكل راوت،
// وكل واحدة كانت بتعمل PrismaClient لوحدها فتستهلك اتصالات الداتابيز كلها
globalForPrisma.prisma = prisma

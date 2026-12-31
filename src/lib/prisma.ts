import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// قراءة رابط قاعدة البيانات من متغيرات البيئة
let databaseUrl = process.env.DATABASE_URL || '';

// إضافة حد الاتصالات برمجياً لتجنب مشكلة الـ FATAL: too many connections
if (databaseUrl && !databaseUrl.includes('connection_limit')) {
  databaseUrl += databaseUrl.includes('?') ? '&connection_limit=2' : '?connection_limit=2';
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

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

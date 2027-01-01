import { PrismaClient } from '@prisma/client'
import { withAccelerate } from '@prisma/extension-accelerate'

const globalForPrisma = globalThis as unknown as {
  prisma: any
}

const isAccelerateUrl = (url: string) => /^prisma(\+postgres)?:\/\//i.test(url)

// أولوية العنوان: المُجمَّع (pooled) قبل المباشر — المباشر بيخلص اتصالات الداتابيز بسرعة
// مع كل instance على فيرسل، وده اللي كان بيرجّع P2037: too many connections
const candidates = [
  process.env.DATABASE_URL_POOLED,
  process.env.PRISMA_DATABASE_URL,
  process.env.DATABASE_URL,
].filter((u): u is string => Boolean(u && u.trim()))

// نفضّل عنوان postgres عادي لو متاح، وإلا نستخدم عنوان Accelerate
let databaseUrl = candidates.find(u => !isAccelerateUrl(u)) || candidates[0] || ''

if (databaseUrl && !isAccelerateUrl(databaseUrl)) {
  if (!databaseUrl.includes('connection_limit')) {
    databaseUrl += databaseUrl.includes('?') ? '&connection_limit=1' : '?connection_limit=1'
  }
  if (!databaseUrl.includes('pool_timeout')) {
    databaseUrl += '&pool_timeout=20'
  }
}

function createClient() {
  const base = new PrismaClient({
    datasources: {
      db: {
        url: databaseUrl,
      },
    },
    log: process.env.NODE_ENV === 'development' ? ['query'] : ['error'],
  })

  // عناوين prisma:// و prisma+postgres:// بتحتاج امتداد Accelerate
  return isAccelerateUrl(databaseUrl) ? (base.$extends(withAccelerate()) as unknown as PrismaClient) : base
}

export const prisma: PrismaClient = globalForPrisma.prisma ?? createClient()

// نخزّن العميل عالميًا في الإنتاج كمان: Next بيبني bundles منفصلة لكل راوت،
// وكل واحدة كانت بتعمل PrismaClient لوحدها فتستهلك اتصالات الداتابيز كلها
globalForPrisma.prisma = prisma

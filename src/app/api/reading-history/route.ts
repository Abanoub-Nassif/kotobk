import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { errorResponse, successResponse } from '@/lib/utils'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return errorResponse('يجب تسجيل الدخول', 401)
    const userId = (session.user as any).id

    const history = await prisma.readingHistory.findMany({
      where: { userId },
      include: {
        book: {
          include: { category: true },
        },
      },
      orderBy: { lastRead: 'desc' },
    })

    return successResponse({ history })
  } catch (error: any) {
    return errorResponse(error.message || 'فشل جلب سجل القراءة', 500)
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return errorResponse('يجب تسجيل الدخول', 401)
    const userId = (session.user as any).id

    const { bookId, currentPage, totalPages } = await req.json()
    if (!bookId) return errorResponse('معرف الكتاب مطلوب', 400)

    const history = await prisma.readingHistory.upsert({
      where: { userId_bookId: { userId, bookId } },
      create: {
        userId,
        bookId,
        currentPage: currentPage || 1,
        totalPages: totalPages || 0,
        lastRead: new Date(),
      },
      update: {
        currentPage: currentPage || 1,
        ...(totalPages && { totalPages }),
        lastRead: new Date(),
      },
    })

    return successResponse({ history })
  } catch (error: any) {
    return errorResponse(error.message || 'فشل حفظ تقدم القراءة', 500)
  }
}

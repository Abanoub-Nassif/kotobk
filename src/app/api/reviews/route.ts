import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { errorResponse, successResponse } from '@/lib/utils'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return errorResponse('يجب تسجيل الدخول لإضافة مراجعة', 401)
    const userId = (session.user as any).id

    const { bookId, rating, comment } = await req.json()

    if (!bookId || !rating) {
      return errorResponse('التقييم ومعرف الكتاب مطلوبان', 400)
    }

    const numRating = parseInt(rating)
    if (numRating < 1 || numRating > 5) {
      return errorResponse('التقييم يجب أن يكون من 1 إلى 5 نجوم', 400)
    }

    const review = await prisma.review.upsert({
      where: { userId_bookId: { userId, bookId } },
      create: {
        userId,
        bookId,
        rating: numRating,
        comment,
      },
      update: {
        rating: numRating,
        comment,
      },
      include: {
        user: { select: { name: true, avatar: true } },
      },
    })

    return successResponse({ review, message: 'شكراً لتقييمك!' })
  } catch (error: any) {
    return errorResponse(error.message || 'حدث خطأ أثناء إضافة التقييم', 500)
  }
}

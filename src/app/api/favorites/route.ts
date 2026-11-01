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

    const favorites = await prisma.favorite.findMany({
      where: { userId },
      include: {
        book: {
          include: { category: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return successResponse({ favorites })
  } catch (error: any) {
    return errorResponse(error.message || 'فشل جلب المفضلة', 500)
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return errorResponse('يجب تسجيل الدخول', 401)
    const userId = (session.user as any).id

    const { bookId } = await req.json()
    if (!bookId) return errorResponse('معرف الكتاب مطلوب', 400)

    const fav = await prisma.favorite.upsert({
      where: { userId_bookId: { userId, bookId } },
      create: { userId, bookId },
      update: {},
    })

    return successResponse({ favorite: fav, message: 'تمت الإضافة للمفضلة' }, 201)
  } catch (error: any) {
    return errorResponse(error.message || 'حدث خطأ', 500)
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return errorResponse('يجب تسجيل الدخول', 401)
    const userId = (session.user as any).id

    const { bookId } = await req.json()
    if (!bookId) return errorResponse('معرف الكتاب مطلوب', 400)

    await prisma.favorite.deleteMany({
      where: { userId, bookId },
    })

    return successResponse({ message: 'تمت الإزالة من المفضلة' })
  } catch (error: any) {
    return errorResponse(error.message || 'حدث خطأ', 500)
  }
}

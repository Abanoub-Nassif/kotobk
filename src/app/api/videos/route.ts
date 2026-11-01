import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { errorResponse, successResponse } from '@/lib/utils'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const bookId = searchParams.get('bookId')

    const where: any = { isVisible: true }
    if (bookId) {
      where.bookId = bookId
    }

    const videos = await prisma.video.findMany({
      where,
      orderBy: { order: 'asc' },
      include: {
        book: {
          select: { id: true, title: true, cover: true },
        },
      },
    })

    return successResponse({ videos })
  } catch (error: any) {
    return errorResponse(error.message || 'فشل جلب الفيديوهات', 500)
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || (session.user as any)?.role !== 'admin') {
      return errorResponse('غير مصرح', 403)
    }

    const body = await req.json()
    const { title, description, thumbnail, youtubeUrl, videoFile, duration, bookId, isVisible, order } = body

    if (!title) {
      return errorResponse('عنوان الفيديو مطلوب', 400)
    }

    const video = await prisma.video.create({
      data: {
        title,
        description,
        thumbnail,
        youtubeUrl,
        videoFile,
        duration,
        bookId: bookId || null,
        isVisible: isVisible !== undefined ? Boolean(isVisible) : true,
        order: order ? parseInt(order) : 0,
      },
      include: {
        book: true,
      },
    })

    return successResponse({ video, message: 'تم إضافة الفيديو بنجاح' }, 201)
  } catch (error: any) {
    return errorResponse(error.message || 'حدث خطأ أثناء إضافة الفيديو', 500)
  }
}

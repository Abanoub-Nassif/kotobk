import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { errorResponse, successResponse } from '@/lib/utils'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || (session.user as any)?.role !== 'admin') {
      return errorResponse('غير مصرح', 403)
    }

    const body = await req.json()
    const { title, description, thumbnail, youtubeUrl, videoFile, duration, bookId, isVisible, order } = body

    const updated = await prisma.video.update({
      where: { id: params.id },
      data: {
        ...(title && { title }),
        description: description !== undefined ? description : undefined,
        ...(thumbnail !== undefined && { thumbnail }),
        ...(youtubeUrl !== undefined && { youtubeUrl }),
        ...(videoFile !== undefined && { videoFile }),
        ...(duration !== undefined && { duration }),
        bookId: bookId !== undefined ? (bookId || null) : undefined,
        isVisible: isVisible !== undefined ? Boolean(isVisible) : undefined,
        order: order !== undefined ? parseInt(order) : undefined,
      },
    })

    return successResponse({ video: updated, message: 'تم تحديث الفيديو بنجاح' })
  } catch (error: any) {
    return errorResponse(error.message || 'فشل تحديث الفيديو', 500)
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || (session.user as any)?.role !== 'admin') {
      return errorResponse('غير مصرح', 403)
    }

    await prisma.video.delete({
      where: { id: params.id },
    })

    return successResponse({ message: 'تم حذف الفيديو بنجاح' })
  } catch (error: any) {
    return errorResponse(error.message || 'فشل حذف الفيديو', 500)
  }
}

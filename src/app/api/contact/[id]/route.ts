import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { errorResponse, successResponse } from '@/lib/utils'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export const dynamic = 'force-dynamic'

// Admin: Reply or update read status
export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || (session.user as any)?.role !== 'admin') {
      return errorResponse('غير مصرح', 403)
    }

    const { isRead, reply } = await req.json()

    const updateData: any = {}
    if (isRead !== undefined) updateData.isRead = Boolean(isRead)
    if (reply !== undefined) {
      updateData.reply = reply
      updateData.repliedAt = new Date()
      updateData.isRead = true
    }

    const updated = await prisma.contactMessage.update({
      where: { id: params.id },
      data: updateData,
    })

    return successResponse({ message: updated })
  } catch (error: any) {
    return errorResponse('فشل في تحديث الرسالة', 500)
  }
}

// Admin: Delete message
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || (session.user as any)?.role !== 'admin') {
      return errorResponse('غير مصرح', 403)
    }

    await prisma.contactMessage.delete({
      where: { id: params.id },
    })

    return successResponse({ message: 'تم حذف الرسالة بنجاح' })
  } catch (error: any) {
    return errorResponse('فشل في حذف الرسالة', 500)
  }
}

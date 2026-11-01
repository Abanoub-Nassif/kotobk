import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { errorResponse, successResponse } from '@/lib/utils'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || (session.user as any)?.role !== 'admin') {
      return errorResponse('غير مصرح', 403)
    }

    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        avatar: true,
        createdAt: true,
        _count: {
          select: { orders: true, library: true },
        },
      },
    }).catch(() => [])

    return successResponse({ users })
  } catch (error: any) {
    return errorResponse(error.message || 'فشل جلب المستخدمين', 500)
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || (session.user as any)?.role !== 'admin') {
      return errorResponse('غير مصرح', 403)
    }

    const { userId, isActive, role } = await req.json()
    if (!userId) return errorResponse('معرف المستخدم مطلوب', 400)

    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(isActive !== undefined && { isActive: Boolean(isActive) }),
        ...(role !== undefined && { role }),
      },
      select: { id: true, name: true, email: true, role: true, isActive: true },
    })

    return successResponse({ user: updated, message: 'تم تحديث حالة المستخدم بنجاح' })
  } catch (error: any) {
    return errorResponse(error.message || 'فشل تحديث المستخدم', 500)
  }
}

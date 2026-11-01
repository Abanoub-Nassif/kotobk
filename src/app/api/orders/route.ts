import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { errorResponse, successResponse } from '@/lib/utils'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return errorResponse('يجب تسجيل الدخول', 401)
    const userId = (session.user as any).id
    const userRole = (session.user as any).role

    // Admin can see all or specific; users see only theirs
    const { searchParams } = new URL(req.url)
    const all = searchParams.get('all') === 'true' && userRole === 'admin'

    const orders = await prisma.order.findMany({
      where: all ? {} : { userId },
      include: {
        user: { select: { id: true, name: true, email: true } },
        items: {
          include: {
            book: { select: { id: true, title: true, cover: true, author: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return successResponse({ orders })
  } catch (error: any) {
    return errorResponse(error.message || 'فشل جلب الطلبات', 500)
  }
}

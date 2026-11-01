import { prisma } from '@/lib/prisma'
import { errorResponse, successResponse } from '@/lib/utils'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session || (session.user as any)?.role !== 'admin') {
      return errorResponse('غير مصرح', 403)
    }

    const [
      totalBooks,
      totalUsers,
      totalOrders,
      freeBooksCount,
      paidBooksCount,
      totalSalesResult,
      mostReadBooks,
      bestSellingBooks,
      recentOrders,
    ] = await Promise.all([
      prisma.book.count(),
      prisma.user.count(),
      prisma.order.count(),
      prisma.book.count({ where: { isFree: true } }),
      prisma.book.count({ where: { isFree: false } }),
      prisma.order.aggregate({
        where: { status: 'paid' },
        _sum: { total: true },
      }),
      prisma.book.findMany({
        orderBy: { readCount: 'desc' },
        take: 5,
        select: { id: true, title: true, author: true, readCount: true, cover: true },
      }),
      prisma.book.findMany({
        where: { isFree: false },
        orderBy: { salesCount: 'desc' },
        take: 5,
        select: { id: true, title: true, author: true, salesCount: true, price: true, cover: true },
      }),
      prisma.order.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { name: true, email: true } },
          items: { include: { book: { select: { title: true } } } },
        },
      }),
    ])

    return successResponse({
      stats: {
        totalBooks,
        totalUsers,
        totalOrders,
        freeBooksCount,
        paidBooksCount,
        totalSales: totalSalesResult._sum.total || 0,
      },
      mostReadBooks,
      bestSellingBooks,
      recentOrders,
    })
  } catch (error: any) {
    console.error('Admin stats error:', error)
    return errorResponse(error.message || 'فشل جلب الإحصائيات', 500)
  }
}

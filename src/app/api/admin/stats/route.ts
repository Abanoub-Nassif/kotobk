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
      prisma.book.count().catch(() => 0),
      prisma.user.count().catch(() => 0),
      prisma.order.count().catch(() => 0),
      prisma.book.count({ where: { isFree: true } }).catch(() => 0),
      prisma.book.count({ where: { isFree: false } }).catch(() => 0),
      prisma.order.aggregate({
        where: { status: 'paid' },
        _sum: { total: true },
      }).catch(() => ({ _sum: { total: 0 } })),
      prisma.book.findMany({
        orderBy: { readCount: 'desc' },
        take: 5,
        select: { id: true, title: true, author: true, readCount: true, cover: true },
      }).catch(() => []),
      prisma.book.findMany({
        where: { isFree: false },
        orderBy: { salesCount: 'desc' },
        take: 5,
        select: { id: true, title: true, author: true, salesCount: true, price: true, cover: true },
      }).catch(() => []),
      prisma.order.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { name: true, email: true } },
          items: { include: { book: { select: { title: true } } } },
        },
      }).catch(() => []),
    ])

    return successResponse({
      stats: {
        totalBooks,
        totalUsers,
        totalOrders,
        freeBooksCount,
        paidBooksCount,
        totalSales: totalSalesResult._sum?.total || 0,
      },
      mostReadBooks,
      bestSellingBooks,
      recentOrders,
    })
  } catch (error: any) {
    return errorResponse(error.message || 'فشل جلب الإحصائيات', 500)
  }
}

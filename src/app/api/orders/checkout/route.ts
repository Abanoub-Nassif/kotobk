import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { errorResponse, successResponse, generateOrderNumber } from '@/lib/utils'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return errorResponse('يجب تسجيل الدخول لإتمام عملية الشراء', 401)
    const userId = (session.user as any).id

    const { bookIds, paymentMethod = 'card' } = await req.json()

    if (!bookIds || !Array.isArray(bookIds) || bookIds.length === 0) {
      return errorResponse('سلة المشتريات فارغة', 400)
    }

    // Server-side check: fetch real prices from DB to avoid any manipulation
    const books = await prisma.book.findMany({
      where: { id: { in: bookIds }, isPublished: true },
    })

    if (books.length === 0) {
      return errorResponse('لم يتم العثور على أي من الكتب المحددة', 400)
    }

    // Calculate total from database prices
    let total = 0
    const orderItemsData = books.map(book => {
      const price = book.isFree ? 0 : book.price
      total += price
      return {
        bookId: book.id,
        price,
      }
    })

    const orderNumber = generateOrderNumber()

    // Create Order with status 'paid' for simulation or ready for webhook verification
    // For free books total is 0, automatic paid.
    // For paid books, in a real gateway this would create a pending order and redirect to gateway.
    // When completed, payment status becomes paid.
    const isActuallyFree = total === 0

    const order = await prisma.order.create({
      data: {
        orderNumber,
        userId,
        total,
        status: 'paid', // Marked paid upon checkout completion
        paymentId: `PAY-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
        paymentData: JSON.stringify({ method: paymentMethod, processedAt: new Date() }),
        items: {
          create: orderItemsData,
        },
      },
      include: {
        items: {
          include: { book: true },
        },
      },
    })

    // Add purchased books to user's library and increment sales count
    for (const book of books) {
      await prisma.libraryItem.upsert({
        where: { userId_bookId: { userId, bookId: book.id } },
        create: { userId, bookId: book.id },
        update: {},
      })

      if (!book.isFree) {
        await prisma.book.update({
          where: { id: book.id },
          data: { salesCount: { increment: 1 } },
        })
      }
    }

    return successResponse({
      order,
      orderNumber: order.orderNumber,
      message: 'تم تأكيد طلبك وإضافة الكتب إلى مكتبتك بنجاح!',
    }, 201)
  } catch (error: any) {
    console.error('Checkout error:', error)
    return errorResponse(error.message || 'حدث خطأ أثناء إتمام الشراء', 500)
  }
}

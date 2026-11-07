import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { errorResponse, successResponse } from '@/lib/utils'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    
    // Check if login is required
    const settingRecord = await prisma.siteSettings.findUnique({
      where: { key: 'requireLoginToRead' },
    }).catch(() => null)

    const requireLoginToRead = settingRecord?.value === 'true'
    if (requireLoginToRead && !session) {
      return errorResponse('يجب تسجيل الدخول لقراءة الكتب', 401)
    }

    const book = await prisma.book.findUnique({
      where: { id: params.id },
      select: {
        id: true,
        title: true,
        author: true,
        isFree: true,
        pdfFile: true,
        allowDownload: true,
        pages: true,
      },
    })

    if (!book) {
      return errorResponse('الكتاب غير موجود', 404)
    }

    if (!book.pdfFile) {
      return errorResponse('ملف الـ PDF الخاص بهذا الكتاب غير متوفر حالياً', 404)
    }

    let hasAccess = false
    const userId = (session?.user as any)?.id
    const userRole = (session?.user as any)?.role

    // 1. If admin, full access
    if (userRole === 'admin') {
      hasAccess = true
    }
    // 2. If free book, access granted
    else if (book.isFree) {
      hasAccess = true
    }
    // 3. If paid book, verify server-side purchase
    else {
      if (!session || !userId) {
        return errorResponse('يرجى تسجيل الدخول للتحقق من ملكية هذا الكتاب', 401)
      }

      const purchase = await prisma.orderItem.findFirst({
        where: {
          bookId: book.id,
          order: {
            userId: userId,
            status: 'paid',
          },
        },
      })

      const inLibrary = await prisma.libraryItem.findUnique({
        where: {
          userId_bookId: {
            userId: userId,
            bookId: book.id,
          },
        },
      })

      if (purchase || inLibrary) {
        hasAccess = true
      }
    }

    if (!hasAccess) {
      return errorResponse('لم تقم بشراء هذا الكتاب بعد، يرجى إتمام عملية الشراء للقراءة', 403)
    }

    // Increment readCount asynchronously
    await prisma.book.update({
      where: { id: book.id },
      data: { readCount: { increment: 1 } },
    }).catch(console.error)

    // Also get last read page if logged in
    let lastPage = 1
    if (userId) {
      const history = await prisma.readingHistory.findUnique({
        where: {
          userId_bookId: {
            userId: userId,
            bookId: book.id,
          },
        },
      })
      if (history) {
        lastPage = history.currentPage
      }
    }

    return successResponse({
      pdfUrl: book.pdfFile,
      title: book.title,
      author: book.author,
      allowDownload: book.allowDownload,
      pages: book.pages,
      lastPage,
    })
  } catch (error: any) {
    console.error('Book read authorization error:', error)
    return errorResponse(error.message || 'حدث خطأ أثناء فتح ملف الكتاب', 500)
  }
}

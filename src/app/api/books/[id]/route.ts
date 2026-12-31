import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { errorResponse, successResponse } from '@/lib/utils'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    const isAdmin = (session?.user as any)?.role === 'admin'

    const book = await prisma.book.findUnique({
      where: { id: params.id },
      include: {
        category: true,
        reviews: {
          include: {
            user: { select: { id: true, name: true, avatar: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
        videos: {
          where: { isVisible: true },
        },
      },
    })

    if (!book || (!book.isPublished && !isAdmin)) {
      return errorResponse('الكتاب غير موجود', 404)
    }

    if (isAdmin) return successResponse({ book })

    const { pdfFile, ...publicBook } = book as any
    return successResponse({ book: publicBook })
  } catch (error: any) {
    console.error('Fetch book error:', error)
    return errorResponse(error.message || 'حدث خطأ أثناء جلب بيانات الكتاب', 500)
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || (session.user as any)?.role !== 'admin') {
      return errorResponse('غير مصرح لك بتعديل هذا الكتاب', 403)
    }

    const body = await req.json()
    const {
      title,
      author,
      description,
      cover,
      pdfFile,
      categoryId,
      price,
      isFree,
      allowDownload,
      isPublished,
      isFeatured,
      pages,
      language,
    } = body

    const updatedBook = await prisma.book.update({
      where: { id: params.id },
      data: {
        ...(title && { title }),
        ...(author && { author }),
        description: description !== undefined ? description : undefined,
        ...(cover !== undefined && { cover }),
        ...(pdfFile !== undefined && { pdfFile }),
        categoryId: categoryId || null,
        price: isFree ? 0 : price !== undefined ? parseFloat(price) : undefined,
        isFree: isFree !== undefined ? Boolean(isFree) : undefined,
        allowDownload: allowDownload !== undefined ? Boolean(allowDownload) : undefined,
        isPublished: isPublished !== undefined ? Boolean(isPublished) : undefined,
        isFeatured: isFeatured !== undefined ? Boolean(isFeatured) : undefined,
        pages: pages !== undefined ? (pages ? parseInt(pages) : null) : undefined,
        language: language || undefined,
      },
      include: {
        category: true,
      },
    })

    return successResponse({ book: updatedBook, message: 'تم تحديث بيانات الكتاب بنجاح' })
  } catch (error: any) {
    console.error('Update book error:', error)
    return errorResponse(error.message || 'حدث خطأ أثناء تحديث بيانات الكتاب', 500)
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || (session.user as any)?.role !== 'admin') {
      return errorResponse('غير مصرح لك بحذف هذا الكتاب', 403)
    }

    // Clean up relations
    await prisma.$transaction([
      prisma.favorite.deleteMany({ where: { bookId: params.id } }),
      prisma.libraryItem.deleteMany({ where: { bookId: params.id } }),
      prisma.readingHistory.deleteMany({ where: { bookId: params.id } }),
      prisma.review.deleteMany({ where: { bookId: params.id } }),
      prisma.orderItem.deleteMany({ where: { bookId: params.id } }),
      prisma.video.updateMany({ where: { bookId: params.id }, data: { bookId: null } }),
      prisma.book.delete({ where: { id: params.id } }),
    ])

    return successResponse({ message: 'تم حذف الكتاب بنجاح' })
  } catch (error: any) {
    console.error('Delete book error:', error)
    return errorResponse(error.message || 'حدث خطأ أثناء حذف الكتاب', 500)
  }
}

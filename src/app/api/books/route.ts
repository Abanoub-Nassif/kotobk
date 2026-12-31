import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { errorResponse, successResponse } from '@/lib/utils'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const categoryId = searchParams.get('categoryId')
    const categorySlug = searchParams.get('categorySlug')
    const filter = searchParams.get('filter') // free | paid | featured
    const sort = searchParams.get('sort') // latest | mostRead | bestSeller | priceAsc | priceDesc
    const search = searchParams.get('q')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const skip = (page - 1) * limit

    const where: any = {
      isPublished: true,
    }

    if (categoryId) {
      where.categoryId = categoryId
    }

    if (categorySlug) {
      where.category = { slug: categorySlug }
    }

    if (filter === 'free') {
      where.isFree = true
    } else if (filter === 'paid') {
      where.isFree = false
    } else if (filter === 'featured') {
      where.isFeatured = true
    }

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { author: { contains: search } },
        { description: { contains: search } },
      ]
    }

    let orderBy: any = { createdAt: 'desc' }
    if (sort === 'mostRead') {
      orderBy = { readCount: 'desc' }
    } else if (sort === 'bestSeller') {
      orderBy = { salesCount: 'desc' }
    } else if (sort === 'priceAsc') {
      orderBy = { price: 'asc' }
    } else if (sort === 'priceDesc') {
      orderBy = { price: 'desc' }
    }

    const [books, total] = await Promise.all([
      prisma.book.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: {
          category: { select: { id: true, name: true, slug: true } },
          reviews: { select: { rating: true } },
        },
      }),
      prisma.book.count({ where }),
    ])

    const publicBooks = books.map(({ pdfFile, ...rest }: any) => rest)

    return successResponse({
      books: publicBooks,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error: any) {
    console.error('Fetch books error:', error)
    return errorResponse(error.message || 'حدث خطأ أثناء جلب الكتب', 500)
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || (session.user as any)?.role !== 'admin') {
      return errorResponse('غير مصرح لك بإضافة كتب', 403)
    }

    const body = await req.json()
    const {
      title,
      author,
      description,
      cover,
      pdfFile,
      categoryId,
      price = 0,
      isFree = false,
      allowDownload = false,
      isPublished = true,
      isFeatured = false,
      pages,
      language = 'ar',
    } = body

    if (!title || !author) {
      return errorResponse('اسم الكتاب واسم المؤلف مطلوبان', 400)
    }

    const book = await prisma.book.create({
      data: {
        title,
        author,
        description,
        cover,
        pdfFile,
        categoryId: categoryId || null,
        price: isFree ? 0 : parseFloat(price) || 0,
        isFree: Boolean(isFree),
        allowDownload: Boolean(allowDownload),
        isPublished: Boolean(isPublished),
        isFeatured: Boolean(isFeatured),
        pages: pages ? parseInt(pages) : null,
        language,
        publishedAt: new Date(),
      },
      include: {
        category: true,
      },
    })

    return successResponse({ book, message: 'تم إضافة الكتاب بنجاح' }, 201)
  } catch (error: any) {
    console.error('Create book error:', error)
    return errorResponse(error.message || 'حدث خطأ أثناء إضافة الكتاب', 500)
  }
}

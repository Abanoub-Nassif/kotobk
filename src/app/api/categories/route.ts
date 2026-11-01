import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { errorResponse, successResponse, slugify } from '@/lib/utils'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' },
      include: {
        _count: {
          select: {
            books: {
              where: { isPublished: true },
            },
          },
        },
      },
    })
    return successResponse({ categories })
  } catch (error: any) {
    return errorResponse(error.message || 'فشل جلب التصنيفات', 500)
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || (session.user as any)?.role !== 'admin') {
      return errorResponse('غير مصرح', 403)
    }

    const body = await req.json()
    const { name, description, image, icon, order } = body

    if (!name) {
      return errorResponse('اسم التصنيف مطلوب', 400)
    }

    const baseSlug = slugify(name) || `cat-${Date.now()}`
    let slug = baseSlug
    let counter = 1
    while (await prisma.category.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter++}`
    }

    const category = await prisma.category.create({
      data: {
        name,
        slug,
        description,
        image,
        icon,
        order: order ? parseInt(order) : 0,
      },
    })

    return successResponse({ category, message: 'تم إنشاء التصنيف بنجاح' }, 201)
  } catch (error: any) {
    return errorResponse(error.message || 'حدث خطأ أثناء إنشاء التصنيف', 500)
  }
}

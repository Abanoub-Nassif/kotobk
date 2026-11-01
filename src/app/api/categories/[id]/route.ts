import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { errorResponse, successResponse, slugify } from '@/lib/utils'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || (session.user as any)?.role !== 'admin') {
      return errorResponse('غير مصرح', 403)
    }

    const body = await req.json()
    const { name, description, image, icon, order, isActive } = body

    const data: any = {}
    if (name) {
      data.name = name
      data.slug = slugify(name) || `cat-${Date.now()}`
    }
    if (description !== undefined) data.description = description
    if (image !== undefined) data.image = image
    if (icon !== undefined) data.icon = icon
    if (order !== undefined) data.order = parseInt(order)
    if (isActive !== undefined) data.isActive = Boolean(isActive)

    const updated = await prisma.category.update({
      where: { id: params.id },
      data,
    })

    return successResponse({ category: updated, message: 'تم تحديث التصنيف' })
  } catch (error: any) {
    return errorResponse(error.message || 'فشل تحديث التصنيف', 500)
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || (session.user as any)?.role !== 'admin') {
      return errorResponse('غير مصرح', 403)
    }

    // Unlink books before deleting category
    await prisma.book.updateMany({
      where: { categoryId: params.id },
      data: { categoryId: null },
    })

    await prisma.category.delete({
      where: { id: params.id },
    })

    return successResponse({ message: 'تم حذف التصنيف' })
  } catch (error: any) {
    return errorResponse(error.message || 'فشل حذف التصنيف', 500)
  }
}

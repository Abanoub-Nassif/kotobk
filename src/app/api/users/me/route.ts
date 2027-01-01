import { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { errorResponse, successResponse } from '@/lib/utils'

export const dynamic = 'force-dynamic'

// تحديث بيانات المستخدم الحالي (الاسم) — كل مستخدم بيعدّل حسابه هو بس
export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const userId = (session?.user as any)?.id as string | undefined

    if (!userId) return errorResponse('يجب تسجيل الدخول', 401)

    const body = await req.json()
    const name = typeof body?.name === 'string' ? body.name.trim() : ''

    if (!name || name.length < 2) {
      return errorResponse('الاسم قصير جدًا', 400)
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: { name: name.slice(0, 80) },
      select: { id: true, name: true, email: true },
    })

    return successResponse({ user })
  } catch (error) {
    console.error('Update profile error:', error)
    return errorResponse('فشل تحديث البيانات', 500)
  }
}

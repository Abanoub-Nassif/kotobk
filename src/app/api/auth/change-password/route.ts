import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { errorResponse, successResponse } from '@/lib/utils'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import bcrypt from 'bcryptjs'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || !session.user?.email) {
      return errorResponse('يجب تسجيل الدخول أولاً', 401)
    }

    const { currentPassword, newPassword } = await req.json()

    if (!currentPassword || !newPassword) {
      return errorResponse('يرجى إدخال كلمة المرور الحالية والجديدة', 400)
    }

    if (newPassword.length < 6) {
      return errorResponse('كلمة المرور الجديدة يجب ألا تقل عن 6 أحرف', 400)
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email.toLowerCase() },
    })

    if (!user) {
      return errorResponse('المستخدم غير موجود', 404)
    }

    const isValid = await bcrypt.compare(currentPassword, user.password)
    if (!isValid) {
      return errorResponse('كلمة المرور الحالية غير صحيحة', 400)
    }

    const hashedNewPassword = await bcrypt.hash(newPassword, 12)

    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashedNewPassword },
    })

    return successResponse({ message: 'تم تغيير كلمة المرور بنجاح!' })
  } catch (error: any) {
    console.error('Password change error:', error)
    return errorResponse('حدث خطأ أثناء تغيير كلمة المرور', 500)
  }
}

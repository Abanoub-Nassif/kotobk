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
    if (!session || (session.user as any)?.role !== 'admin') {
      return errorResponse('غير مصرح لك بتنفيذ هذه العملية', 403)
    }

    const { userId, newPassword } = await req.json()

    if (!userId || !newPassword) {
      return errorResponse('بيانات غير مكتملة', 400)
    }

    if (newPassword.length < 6) {
      return errorResponse('كلمة المرور يجب ألا تقل عن 6 أحرف', 400)
    }

    const targetUser = await prisma.user.findUnique({
      where: { id: userId },
    })

    if (!targetUser) {
      return errorResponse('المستخدم غير موجود', 404)
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10)

    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    })

    return successResponse({
      message: `تم تغيير كلمة مرور المستخدم ${targetUser.name || targetUser.email} بنجاح إلى: ${newPassword}`,
    })
  } catch (error) {
    console.error('Admin reset password error:', error)
    return errorResponse('حدث خطأ أثناء إعادة تعيين كلمة المرور', 500)
  }
}

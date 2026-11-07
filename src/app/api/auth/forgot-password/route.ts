import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { errorResponse, successResponse } from '@/lib/utils'
import bcrypt from 'bcryptjs'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  try {
    const { email, newPassword } = await req.json()

    if (!email || !newPassword) {
      return errorResponse('يرجى كتابة البريد الإلكتروني وكلمة المرور الجديدة', 400)
    }

    if (newPassword.length < 6) {
      return errorResponse('كلمة المرور يجب ألا تقل عن 6 أحرف', 400)
    }

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    })

    if (!user) {
      return errorResponse('البريد الإلكتروني المدخل غير مسجل في منصة كتبك', 404)
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10)

    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashedPassword },
    })

    return successResponse({
      message: 'تم إعادة تعيين كلمة المرور بنجاح! يمكنك الآن تسجيل الدخول بكلمة المرور الجديدة.',
    })
  } catch (error) {
    console.error('Forgot password error:', error)
    return errorResponse('حدث خطأ أثناء استعادة كلمة المرور', 500)
  }
}

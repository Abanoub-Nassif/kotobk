import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'
import { errorResponse, successResponse, rateLimit, clientIp } from '@/lib/utils'
import { verifyResetToken } from '@/lib/password-reset'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  try {
    const limit = rateLimit(`reset:${clientIp(req)}`, 10, 60_000)
    if (!limit.allowed) return errorResponse('محاولات كثيرة، جرب تاني بعد دقيقة', 429)

    const { token, password } = await req.json()

    if (!token || typeof token !== 'string') {
      return errorResponse('الرابط غير صالح', 400)
    }
    if (typeof password !== 'string' || password.length < 8) {
      return errorResponse('كلمة المرور لازم تكون ٨ أحرف على الأقل', 400)
    }

    const user = await verifyResetToken(token)
    if (!user) {
      return errorResponse('الرابط غير صالح أو انتهت صلاحيته. اطلب رابط جديد.', 400)
    }

    const hashed = await bcrypt.hash(password, 12)
    await prisma.user.update({ where: { id: user.id }, data: { password: hashed } })

    return successResponse({ message: 'تم تعيين كلمة المرور الجديدة. تقدر تسجل الدخول دلوقتي.' })
  } catch (error) {
    console.error('Reset password error:', error)
    return errorResponse('حدث خطأ، جرب تاني', 500)
  }
}

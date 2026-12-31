import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { errorResponse, successResponse, rateLimit, clientIp } from '@/lib/utils'
import { createResetToken, sendResetEmail } from '@/lib/password-reset'

export const dynamic = 'force-dynamic'

// يبعت رابط لتعيين كلمة مرور جديدة. الرد دايمًا عام عشان مانكشفش الإيميلات المسجلة.
export async function POST(req: NextRequest) {
  try {
    const limit = rateLimit(`forgot:${clientIp(req)}`, 5, 60_000)
    if (!limit.allowed) return errorResponse('محاولات كثيرة، جرب تاني بعد دقيقة', 429)

    const { email } = await req.json()
    const normalized = typeof email === 'string' ? email.toLowerCase().trim() : ''

    const genericMessage = 'لو الإيميل ده مسجل عندنا، هيوصلك رابط لتعيين كلمة مرور جديدة خلال دقايق.'

    if (!normalized) return errorResponse('اكتب الإيميل الأول', 400)

    const user = await prisma.user.findUnique({
      where: { email: normalized },
      select: { id: true, email: true, name: true, password: true, isActive: true },
    })

    if (user && user.isActive !== false) {
      const token = createResetToken(user.id, user.password)
      const base = process.env.NEXTAUTH_URL || 'https://kotobk.vercel.app'
      const link = `${base}/auth/reset-password?token=${encodeURIComponent(token)}`
      await sendResetEmail(user.email, user.name || '', link)
    }

    return successResponse({ message: genericMessage })
  } catch (error) {
    console.error('Forgot password error:', error)
    return errorResponse('حدث خطأ، جرب تاني', 500)
  }
}

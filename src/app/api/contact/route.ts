import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { errorResponse, successResponse, rateLimit, clientIp } from '@/lib/utils'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export const dynamic = 'force-dynamic'

// Public or User: Send a contact message
export async function POST(req: NextRequest) {
  try {
    const limit = rateLimit(`contact:${clientIp(req)}`, 5, 60_000)
    if (!limit.allowed) {
      return errorResponse('محاولات كثيرة، جرب تاني بعد دقيقة', 429)
    }

    const { name, email, subject, message } = await req.json()

    if (!name || !email || !subject || !message) {
      return errorResponse('جميع الحقول مطلوبة', 400)
    }

    const contact = await prisma.contactMessage.create({
      data: {
        name,
        email: email.toLowerCase().trim(),
        subject,
        message,
      },
    })

    return successResponse({ contact, message: 'تم استلام رسالتك بنجاح وسنقوم بالرد عليك هنا على الموقع' }, 201)
  } catch (error: any) {
    console.error('Contact submit error:', error)
    return errorResponse('حدث خطأ أثناء إرسال الرسالة، يرجى المحاولة لاحقاً', 500)
  }
}

// Get contact messages
// If admin: returns all messages
// If logged-in user: returns their own messages by user email
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || !session.user?.email) {
      return errorResponse('يجب تسجيل الدخول لعرض الرسائل', 401)
    }

    const userRole = (session.user as any)?.role
    const userEmail = session.user.email.toLowerCase().trim()

    // If admin and requested all
    const { searchParams } = new URL(req.url)
    const isAdminView = searchParams.get('admin') === 'true' && userRole === 'admin'

    const messages = await prisma.contactMessage.findMany({
      where: isAdminView ? {} : { email: userEmail },
      orderBy: { createdAt: 'desc' },
    })

    return successResponse({ messages })
  } catch (error: any) {
    console.error('Get contact messages error:', error)
    return errorResponse('فشل في جلب الرسائل', 500)
  }
}

import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { errorResponse, successResponse } from '@/lib/utils'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export const dynamic = 'force-dynamic'

// Public: Send a contact message
export async function POST(req: NextRequest) {
  try {
    const { name, email, subject, message } = await req.json()

    if (!name || !email || !subject || !message) {
      return errorResponse('جميع الحقول مطلوبة', 400)
    }

    const contact = await prisma.contactMessage.create({
      data: {
        name,
        email,
        subject,
        message,
      },
    })

    return successResponse({ contact, message: 'تم استلام رسالتك بنجاح وسنتواصل معك قريباً' }, 201)
  } catch (error: any) {
    console.error('Contact submit error:', error)
    return errorResponse('حدث خطأ أثناء إرسال الرسالة، يرجى المحاولة لاحقاً', 500)
  }
}

// Admin: Get all contact messages
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || (session.user as any)?.role !== 'admin') {
      return errorResponse('غير مصرح لك بالوصول', 403)
    }

    const messages = await prisma.contactMessage.findMany({
      orderBy: { createdAt: 'desc' },
    })

    return successResponse({ messages })
  } catch (error: any) {
    console.error('Get contact messages error:', error)
    return errorResponse('فشل في جلب الرسائل', 500)
  }
}

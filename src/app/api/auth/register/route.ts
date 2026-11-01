import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'
import { errorResponse, successResponse } from '@/lib/utils'

export async function POST(req: NextRequest) {
  try {
    const { name, email, password } = await req.json()

    if (!name || !email || !password) {
      return errorResponse('يرجى تعبئة جميع الحقول المطلوبة', 400)
    }

    if (password.length < 6) {
      return errorResponse('كلمة المرور يجب ألا تقل عن 6 أحرف', 400)
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    })

    if (existingUser) {
      return errorResponse('البريد الإلكتروني مستخدم بالفعل', 400)
    }

    const hashedPassword = await bcrypt.hash(password, 12)

    // Check if this is the first user; if so, make them admin
    const userCount = await prisma.user.count()
    const role = userCount === 0 ? 'admin' : 'user'

    const user = await prisma.user.create({
      data: {
        name,
        email: email.toLowerCase(),
        password: hashedPassword,
        role,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    })

    return successResponse({ user, message: 'تم إنشاء الحساب بنجاح' }, 201)
  } catch (error: any) {
    console.error('Registration error:', error)
    return errorResponse(error.message || 'حدث خطأ أثناء إنشاء الحساب', 500)
  }
}

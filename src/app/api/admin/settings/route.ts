import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { errorResponse, successResponse } from '@/lib/utils'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export const dynamic = 'force-dynamic'

// Public: Get site settings (sensitive keys are admin-only)
const SENSITIVE_KEY = /(email|password|secret|token|admin|key|phone)/i

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    const isAdmin = (session?.user as any)?.role === 'admin'

    const settings = await prisma.siteSettings.findMany()
    const settingsMap: Record<string, string> = {}
    settings.forEach((s) => {
      if (!isAdmin && SENSITIVE_KEY.test(s.key)) return
      settingsMap[s.key] = s.value
    })

    return successResponse({ settings: settingsMap })
  } catch (error: any) {
    return errorResponse('فشل في جلب إعدادات الموقع', 500)
  }
}

// Admin: Update site settings
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || (session.user as any)?.role !== 'admin') {
      return errorResponse('غير مصرح لك بتعديل الإعدادات', 403)
    }

    const body = await req.json()
    // body is a map of key-value pairs
    for (const [key, value] of Object.entries(body)) {
      if (typeof key === 'string' && value !== undefined) {
        await prisma.siteSettings.upsert({
          where: { key },
          create: { key, value: String(value) },
          update: { value: String(value) },
        })
      }
    }

    return successResponse({ message: 'تم حفظ إعدادات الموقع بنجاح في قاعدة البيانات!' })
  } catch (error: any) {
    console.error('Settings update error:', error)
    return errorResponse('حدث خطأ أثناء حفظ الإعدادات', 500)
  }
}

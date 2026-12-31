import { NextRequest } from 'next/server'
import { errorResponse } from '@/lib/utils'

export const dynamic = 'force-dynamic'

// استعادة كلمة المرور تحتاج توكن موقّع يتبعت على الإيميل.
// لحد ما ده يتبني، الراوت ده مقفول: من غير توكن أي حد يعرف الإيميل
// كان يقدر يغيّر باسورد أي حساب.
export async function POST(_req: NextRequest) {
  return errorResponse('استعادة كلمة المرور غير متاحة حاليًا. تواصل مع الدعم لإعادة تعيين كلمة المرور.', 501)
}

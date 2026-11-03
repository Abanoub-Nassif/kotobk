import { randomUUID } from 'crypto'
import { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { createSupabaseSignedUpload } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

const imageTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif'])

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || (session.user as any)?.role !== 'admin') {
      return Response.json({ success: false, error: 'غير مصرح' }, { status: 403 })
    }

    const { purpose, contentType, size } = await request.json()
    const isPdf = purpose === 'book-pdf' && contentType === 'application/pdf' && size <= 32 * 1024 * 1024
    const isBookImage = purpose === 'book-image' && imageTypes.has(contentType) && size <= 8 * 1024 * 1024
    const isCover = purpose === 'cover' && imageTypes.has(contentType) && size <= 4 * 1024 * 1024
    const isCategory = purpose === 'category' && imageTypes.has(contentType) && size <= 4 * 1024 * 1024

    if (![isPdf, isBookImage, isCover, isCategory].some(Boolean)) {
      return Response.json({ success: false, error: 'نوع الملف غير مدعوم أو حجمه أكبر من المسموح' }, { status: 400 })
    }

    const extension = contentType === 'application/pdf' ? 'pdf' : contentType.split('/')[1].replace('jpeg', 'jpg')
    const folder = purpose === 'cover' ? 'covers' : purpose === 'category' ? 'categories' : 'books'
    const path = `${folder}/${randomUUID()}.${extension}`
    const bucket = process.env.SUPABASE_STORAGE_BUCKET || 'kotobk-files'
    const { signedUrl } = await createSupabaseSignedUpload(bucket, path)

    let fileUrl = `supabase:${path}`
    if (purpose === 'book-image') fileUrl += '#image'
    if (purpose === 'cover' || purpose === 'category') {
      fileUrl = `/api/media/${path.split('/').map(encodeURIComponent).join('/')}`
    }

    return Response.json({
      success: true,
      bucket,
      signedUrl,
      fileUrl,
    })
  } catch (error) {
    console.error('Supabase upload signing error:', error)
    return Response.json({ success: false, error: 'تعذر تجهيز رفع الملف. تحقق من إعدادات Supabase.' }, { status: 500 })
  }
}

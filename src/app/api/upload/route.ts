import { NextRequest } from 'next/server'
import { writeFile } from 'fs/promises'
import path from 'path'
import { v4 as uuidv4 } from 'uuid'
import { getUploadPath, MAX_FILE_SIZE, ALLOWED_PDF_TYPES, ALLOWED_IMAGE_TYPES, ALLOWED_VIDEO_TYPES } from '@/lib/upload'
import { errorResponse, successResponse } from '@/lib/utils'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return errorResponse('يجب تسجيل الدخول لرفع الملفات', 401)
    }

    const formData = await req.formData()
    const file = formData.get('file') as File | null
    const type = (formData.get('type') as string) || 'covers'

    if (!file) {
      return errorResponse('لم يتم اختيار أي ملف', 400)
    }

    if (file.size > MAX_FILE_SIZE) {
      return errorResponse('حجم الملف يتجاوز الحد المسموح (100 ميجابايت)', 400)
    }

    const validTypes = ['books', 'covers', 'videos', 'categories', 'avatars'] as const
    if (!validTypes.includes(type as any)) {
      return errorResponse('نوع ملف غير صالح', 400)
    }

    // Validate mime type
    if (type === 'books' && !ALLOWED_PDF_TYPES.includes(file.type)) {
      return errorResponse('نوع ملف غير مدعوم للكتب، يرجى رفع ملف PDF فقط', 400)
    }

    if ((type === 'covers' || type === 'categories' || type === 'avatars') && !ALLOWED_IMAGE_TYPES.includes(file.type)) {
      return errorResponse('نوع صورة غير مدعوم (JPG, PNG, WEBP, GIF فقط)', 400)
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const uploadDir = getUploadPath(type as any)
    const fileExt = path.extname(file.name) || (type === 'books' ? '.pdf' : '.png')
    const fileName = `${uuidv4()}${fileExt}`
    const fullPath = path.join(uploadDir, fileName)

    await writeFile(fullPath, buffer)

    const fileUrl = `/uploads/${type}/${fileName}`

    return successResponse({
      url: fileUrl,
      fileName: file.name,
      size: file.size,
    })
  } catch (error: any) {
    console.error('Upload error:', error)
    return errorResponse(error.message || 'حدث خطأ أثناء رفع الملف', 500)
  }
}

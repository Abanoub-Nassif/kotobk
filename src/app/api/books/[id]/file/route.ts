import { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { createSupabaseSignedRead } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const book = await prisma.book.findUnique({
      where: { id: params.id },
      select: { id: true, title: true, pdfFile: true, isFree: true, isPublished: true },
    })

    if (!book?.pdfFile || !book.isPublished) {
      return new Response('الملف غير موجود', { status: 404 })
    }

    const session = await getServerSession(authOptions)
    const userId = (session?.user as any)?.id as string | undefined
    const role = (session?.user as any)?.role

    const loginSetting = await prisma.siteSettings.findUnique({
      where: { key: 'requireLoginToRead' },
      select: { value: true },
    })
    const requireLogin = loginSetting?.value === 'true'
    if (requireLogin && !userId && role !== 'admin') {
      return new Response('يجب تسجيل الدخول للقراءة', { status: 401 })
    }

    let hasAccess = role === 'admin' || book.isFree

    if (!hasAccess && userId) {
      const [purchase, libraryItem] = await Promise.all([
        prisma.orderItem.findFirst({
          where: { bookId: book.id, order: { userId, status: 'paid' } },
          select: { id: true },
        }),
        prisma.libraryItem.findUnique({
          where: { userId_bookId: { userId, bookId: book.id } },
          select: { id: true },
        }),
      ])
      hasAccess = Boolean(purchase || libraryItem)
    }

    if (!hasAccess) return new Response('غير مصرح', { status: userId ? 403 : 401 })

    const rawUrl = book.pdfFile.split('#')[0]
    let fileUrl: URL
    let isSupabaseFile = false
    if (rawUrl.startsWith('supabase:')) {
      const key = rawUrl.slice('supabase:'.length)
      const bucket = process.env.SUPABASE_STORAGE_BUCKET || 'kotobk-files'
      const signedUrl = await createSupabaseSignedRead(bucket, key, 120)
      fileUrl = new URL(signedUrl)
      isSupabaseFile = true
    } else {
      fileUrl = rawUrl.startsWith('/')
        ? new URL(rawUrl, request.nextUrl.origin)
        : new URL(rawUrl)
    }

    if (!isSupabaseFile && fileUrl.origin !== request.nextUrl.origin) {
      const host = fileUrl.hostname.toLowerCase()
      const allowedHost = host === 'utfs.io' || host.endsWith('.utfs.io') ||
        host === 'ufs.sh' || host.endsWith('.ufs.sh') ||
        host === 'uploadthing.com' || host.endsWith('.uploadthing.com')
      if (!allowedHost || fileUrl.protocol !== 'https:') {
        return new Response('مصدر الملف غير مدعوم', { status: 502 })
      }
    }

    const upstream = await fetch(fileUrl, {
      headers: {
        ...(request.headers.get('range') ? { Range: request.headers.get('range')! } : {}),
        ...(request.headers.get('if-range') ? { 'If-Range': request.headers.get('if-range')! } : {}),
      },
      cache: 'no-store',
    })

    if (!upstream.ok && upstream.status !== 206) {
      return new Response('تعذر تحميل الملف من مصدره', { status: upstream.status })
    }

    const safeTitle = book.title.replace(/[\r\n"\\]/g, '_').slice(0, 120) || 'book'
    // بعض المصادر بترجع application/octet-stream للـPDF، والمتصفح ساعتها بينزّله بدل ما يعرضه
    const upstreamType = upstream.headers.get('content-type') || ''
    const isPdfFile = /\.pdf(?:$|[?#])/i.test(rawUrl) || /pdf/i.test(upstreamType)
    const contentType = isPdfFile ? 'application/pdf' : (upstreamType || 'application/octet-stream')

    const headers = new Headers({
      'Content-Type': contentType,
      'Content-Disposition': `inline; filename="book.pdf"; filename*=UTF-8''${encodeURIComponent(`${safeTitle}.pdf`)}`,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    })
    for (const name of ['accept-ranges', 'content-length', 'content-range', 'etag', 'last-modified']) {
      const value = upstream.headers.get(name)
      if (value) headers.set(name, value)
    }

    return new Response(upstream.body, { status: upstream.status, headers })
  } catch (error) {
    console.error('Book file proxy error:', error)
    return new Response('حدث خطأ أثناء تحميل الملف', { status: 502 })
  }
}

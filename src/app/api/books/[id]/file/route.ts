import { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const book = await prisma.book.findUnique({
      where: { id: params.id },
      select: { id: true, pdfFile: true, isFree: true, isPublished: true },
    })

    if (!book?.pdfFile || !book.isPublished) {
      return new Response('الملف غير موجود', { status: 404 })
    }

    const session = await getServerSession(authOptions)
    const userId = (session?.user as any)?.id as string | undefined
    const role = (session?.user as any)?.role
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
    const fileUrl = rawUrl.startsWith('/')
      ? new URL(rawUrl, request.nextUrl.origin)
      : new URL(rawUrl)

    if (fileUrl.origin !== request.nextUrl.origin) {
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

    const headers = new Headers({
      'Content-Type': upstream.headers.get('content-type') || 'application/octet-stream',
      'Content-Disposition': 'inline',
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

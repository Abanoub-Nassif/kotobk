import { createSupabaseSignedRead } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

export async function GET(_request: Request, { params }: { params: { path: string[] } }) {
  try {
    const key = params.path.join('/')
    if (
      !key || key.includes('..') ||
      !(key.startsWith('covers/') || key.startsWith('categories/'))
    ) return new Response('الملف غير موجود', { status: 404 })

    const bucket = process.env.SUPABASE_STORAGE_BUCKET || 'kotobk-files'
    const signedUrl = await createSupabaseSignedRead(bucket, key, 300)
    const upstream = await fetch(signedUrl, { cache: 'no-store' })
    if (!upstream.ok) return new Response('تعذر تحميل الصورة', { status: upstream.status })
    return new Response(upstream.body, {
      headers: {
        'Content-Type': upstream.headers.get('content-type') || 'application/octet-stream',
        'Cache-Control': 'public, max-age=300, stale-while-revalidate=3600',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch (error) {
    console.error('Supabase media proxy error:', error)
    return new Response('تعذر تحميل الصورة', { status: 502 })
  }
}

import { NextRequest } from 'next/server'

export const dynamic = 'force-dynamic'

// راوت الرفع القديم (بيكتب على الفايل سيستم) متعطّل.
// الرفع بقى على Supabase Storage من خلال /api/upload/presign.
export async function POST(_req: NextRequest) {
  return new Response('Not Found', { status: 404 })
}

import { prisma } from '@/lib/prisma'
import VideoManager from './VideoManager'
import { Film } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function AdminVideosPage() {
  const [videos, books] = await Promise.all([
    prisma.video.findMany({
      orderBy: { createdAt: 'desc' },
      include: { book: true },
    }),
    prisma.book.findMany({
      orderBy: { title: 'asc' },
      select: { id: true, title: true },
    }),
  ])

  return (
    <div className="space-y-6">
<div>
<h1 className="text-2xl sm:text-3xl font-black text-ink mb-1">إدارة الفيديوهات <Film className="inline w-6 h-6 align-[-3px]" strokeWidth={1.75} /></h1>
<p className="text-ink-muted text-xs">إضافة فيديوهات يوتيوب أو ملفات فيديو وربطها بالكتب المقابلة لها</p>
</div>
<VideoManager initialVideos={videos} books={books} />
</div>
  )
}

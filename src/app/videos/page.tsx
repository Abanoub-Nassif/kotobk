import { prisma } from '@/lib/prisma'
import MainLayout from '@/components/layout/MainLayout'
import Link from 'next/link'
import Image from 'next/image'
import { getYouTubeId, getYouTubeThumbnail } from '@/lib/utils'
import { BookOpen, Film, Play } from 'lucide-react'

import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'الفيديوهات',
  description: 'فيديوهات ومراجعات الكتب على كتبك.',
}

// صفحة عامة: تتخزن وتتجدد كل دقيقة بدل ما تتبني من الداتابيز مع كل زيارة
export const revalidate = 60

export default async function VideosPage() {
  const videos = await prisma.video.findMany({
    where: { isVisible: true },
    orderBy: { createdAt: 'desc' },
    include: {
      book: {
        select: { id: true, title: true, cover: true },
      },
    },
  })

  return (
    <MainLayout>
<div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
<div className="mb-10 text-center">
<h1 className="text-3xl sm:text-5xl font-black text-ink mb-3">
            فيديوهات شرح الكتب <Film className="inline w-4 h-4 align-[-2px]" strokeWidth={1.75} />
</h1>
<p className="text-ink-muted text-sm max-w-xl mx-auto">
            ملخصات مرئية وشروحات تفاعلية لأبرز الكتب لتتعرف على محتواها قبل البدء في القراءة
          </p>
</div>

        {videos.length === 0 ? (
          <div className="text-center py-20 glass rounded-3xl border border-black/[0.06]">
<div className="mb-5 flex h-24 w-24 items-center justify-center rounded-full" style={{ background: 'var(--accent-soft)' }}>
        <Film className="h-14 w-14" style={{ color: 'var(--accent-strong)' }} strokeWidth={1.4} />
      </div>
<h3 className="text-xl font-bold text-ink mb-2">لا توجد فيديوهات شرح متاحة حالياً</h3>
<p className="text-ink-muted text-sm">سيتم إضافة فيديوهات ملخصات وشروحات للكتب قريباً.</p>
</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {videos.map(video => {
              const ytId = video.youtubeUrl ? getYouTubeId(video.youtubeUrl) : null
              const thumbnail = video.thumbnail || (ytId ? getYouTubeThumbnail(ytId) : null)

              return (
                <Link
                  key={video.id}
                  href={`/videos/${video.id}`}
                  className="group glass rounded-2xl overflow-hidden border border-black/[0.06] hover:border-primary/40 transition-all duration-300 hover:shadow-card-hover"
                >
<div className="relative aspect-video bg-dark-50 overflow-hidden">
                    {thumbnail ? (
                      <Image
                        src={thumbnail}
                        alt={video.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-5xl"><Film className="w-8 h-8" strokeWidth={1.5} /></div>
                    )}
                    <div className="absolute inset-0 flex items-center justify-center transition-colors" style={{ background: 'linear-gradient(to top, rgba(9,18,30,0.55), rgba(9,18,30,0.10))' }}>
<div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90 backdrop-blur-sm transition-transform duration-200 group-hover:scale-105" style={{ boxShadow: 'var(--shadow-md)' }}>
                        <Play className="h-5 w-5 text-ink" fill="currentColor" strokeWidth={0} />
                      </div>
</div>
                    {video.duration && (
                      <div className="absolute bottom-2 left-2 rounded-sm bg-black/75 px-2 py-0.5 font-semibold text-white" style={{ fontSize: '12px' }}>
                        {video.duration}
                      </div>
                    )}
                  </div>
<div className="p-4">
<h3 className="mb-1.5 line-clamp-2 font-semibold text-ink transition-colors group-hover:text-primary" style={{ fontSize: '16px', lineHeight: 1.4 }}>
                      {video.title}
                    </h3>
                    {video.book && (
                      <p className="text-xs text-primary font-medium mb-2">
<BookOpen className="inline w-4 h-4 align-[-2px]" strokeWidth={1.75} /> كتاب: {video.book.title}
                      </p>
                    )}
                    {video.description && (
                      <p className="line-clamp-2 text-ink2" style={{ fontSize: '13px', lineHeight: 1.5 }}>
                        {video.description}
                      </p>
                    )}
                  </div>
</Link>
              )
            })}
          </div>
        )}
      </div>
</MainLayout>
  )
}

import Link from 'next/link'
import Image from 'next/image'
import { ArrowLeft, Play } from 'lucide-react'
import { getYouTubeId, getYouTubeThumbnail } from '@/lib/utils'

interface Video {
  id: string
  title: string
  description: string | null
  thumbnail: string | null
  youtubeUrl: string | null
  duration: string | null
  book: { id: string; title: string } | null
}

export default function VideosSection({ videos }: { videos: Video[] }) {
  return (
    <section className="py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div className="text-right">
            <h2 className="section-title">فيديوهات شرح الكتب</h2>
            <p className="section-subtitle">استمع وشاهد قبل القراءة</p>
          </div>
          <Link href="/videos" className="link-quiet shrink-0">
            عرض الكل
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {videos.map(video => {
            const ytId = video.youtubeUrl ? getYouTubeId(video.youtubeUrl) : null
            const thumbnail = video.thumbnail || (ytId ? getYouTubeThumbnail(ytId) : null)

            return (
              <Link key={video.id} href={`/videos/${video.id}`} className="group block text-right">
                <div className="relative aspect-video rounded-xl overflow-hidden bg-dark-50">
                  {thumbnail ? (
                    <Image
                      src={thumbnail}
                      alt={video.title}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Play className="w-8 h-8 text-ink-faint" strokeWidth={1.5} />
                    </div>
                  )}
                  <div className="absolute inset-0 flex items-center justify-center bg-black/25 group-hover:bg-black/15 transition-colors">
                    <span className="w-12 h-12 rounded-full bg-black/45 backdrop-blur-sm flex items-center justify-center">
                      <Play className="w-5 h-5 text-white" fill="currentColor" strokeWidth={0} />
                    </span>
                  </div>
                  {video.duration && (
                    <span className="absolute bottom-2 left-2 text-ink text-xs">{video.duration}</span>
                  )}
                </div>
                <h3 className="text-ink font-semibold text-sm mt-3 line-clamp-2">{video.title}</h3>
                {video.book && (
                  <p className="text-ink-muted text-xs mt-1">كتاب: {video.book.title}</p>
                )}
                {video.description && (
                  <p className="text-ink-faint text-xs mt-1 line-clamp-2">{video.description}</p>
                )}
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}

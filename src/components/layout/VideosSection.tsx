import Link from 'next/link'
import Image from 'next/image'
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
    <section className="py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="section-title">فيديوهات شرح الكتب</h2>
            <p className="section-subtitle">استمع وشاهد قبل القراءة</p>
          </div>
          <Link href="/videos" className="btn-secondary text-sm px-4 py-2">
            عرض الكل
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {videos.map(video => {
            const ytId = video.youtubeUrl ? getYouTubeId(video.youtubeUrl) : null
            const thumbnail = video.thumbnail || (ytId ? getYouTubeThumbnail(ytId) : null)

            return (
              <Link
                key={video.id}
                href={`/videos/${video.id}`}
                className="group glass rounded-2xl overflow-hidden border border-white/5 hover:border-primary/30 transition-all duration-300 hover:shadow-card-hover"
              >
                <div className="relative h-44 bg-dark-50 overflow-hidden">
                  {thumbnail ? (
                    <Image
                      src={thumbnail}
                      alt={video.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-dark-50 to-dark-100">
                      <span className="text-5xl opacity-50">🎬</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                    <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <svg className="w-6 h-6 text-white mr-1" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    </div>
                  </div>
                  {video.duration && (
                    <div className="absolute bottom-2 left-2 bg-black/70 text-white text-xs px-2 py-0.5 rounded">
                      {video.duration}
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="text-white font-semibold text-sm mb-1 group-hover:text-primary-300 transition-colors line-clamp-2">
                    {video.title}
                  </h3>
                  {video.book && (
                    <p className="text-primary-400 text-xs">📚 {video.book.title}</p>
                  )}
                  {video.description && (
                    <p className="text-gray-500 text-xs mt-1 line-clamp-2">{video.description}</p>
                  )}
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}

import { prisma } from '@/lib/prisma'
import MainLayout from '@/components/layout/MainLayout'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getYouTubeId } from '@/lib/utils'

interface VideoPageProps {
  params: { id: string }
}

export default async function VideoDetailPage({ params }: VideoPageProps) {
  const video = await prisma.video.findUnique({
    where: { id: params.id },
    include: {
      book: {
        include: { category: true },
      },
    },
  })

  if (!video || !video.isVisible) {
    notFound()
  }

  const ytId = video.youtubeUrl ? getYouTubeId(video.youtubeUrl) : null

  return (
    <MainLayout>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-gray-400 mb-6">
          <Link href="/" className="hover:text-white">الرئيسية</Link>
          <span>/</span>
          <Link href="/videos" className="hover:text-white">الفيديوهات</Link>
          <span>/</span>
          <span className="text-primary-300 font-semibold line-clamp-1">{video.title}</span>
        </div>

        {/* Video Player */}
        <div className="aspect-video w-full rounded-3xl overflow-hidden glass border border-primary/30 shadow-purple-lg mb-8 bg-black">
          {ytId ? (
            <iframe
              src={`https://www.youtube.com/embed/${ytId}?autoplay=1`}
              title={video.title}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : video.videoFile ? (
            <video src={video.videoFile} controls className="w-full h-full" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-500">
              الفيديو غير متوفر
            </div>
          )}
        </div>

        {/* Video Info */}
        <div className="glass p-6 sm:p-8 rounded-3xl border border-white/5 mb-10">
          <h1 className="text-2xl sm:text-3xl font-black text-white mb-3">
            {video.title}
          </h1>

          {video.description && (
            <p className="text-gray-300 text-sm sm:text-base leading-relaxed whitespace-pre-line mb-6">
              {video.description}
            </p>
          )}

          {/* Linked Book Card */}
          {video.book && (
            <div className="p-4 rounded-2xl bg-primary/10 border border-primary/20 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <span className="text-4xl">📚</span>
                <div>
                  <h4 className="text-white font-bold text-sm">هذا الفيديو يشرح كتاب: {video.book.title}</h4>
                  <p className="text-xs text-primary-300">للكاتب: {video.book.author}</p>
                </div>
              </div>

              <Link
                href={`/books/${video.book.id}`}
                className="btn-primary px-5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap"
              >
                صفحة الكتاب
              </Link>
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  )
}

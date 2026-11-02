import { prisma } from '@/lib/prisma'
import MainLayout from '@/components/layout/MainLayout'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { formatPrice, formatDate } from '@/lib/utils'
import BookCard from '@/components/books/BookCard'
import ImageWithFallback from '@/components/ImageWithFallback'
import BookActionButtons from './BookActionButtons'
import ReviewSection from './ReviewSection'

interface BookPageProps {
  params: { id: string }
}

export default async function BookDetailsPage({ params }: BookPageProps) {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as any)?.id

  const book = await prisma.book.findUnique({
    where: { id: params.id },
    include: {
      category: true,
      reviews: {
        include: {
          user: { select: { name: true, avatar: true } },
        },
        orderBy: { createdAt: 'desc' },
      },
      videos: {
        where: { isVisible: true },
        orderBy: { order: 'asc' },
      },
    },
  })

  if (!book || !book.isPublished) {
    notFound()
  }

  // Check if current user has already purchased this book
  let hasPurchased = false
  if (userId) {
    const purchase = await prisma.orderItem.findFirst({
      where: {
        bookId: book.id,
        order: { userId, status: 'paid' },
      },
    })
    const libraryItem = await prisma.libraryItem.findUnique({
      where: { userId_bookId: { userId, bookId: book.id } },
    })
    if (purchase || libraryItem) {
      hasPurchased = true
    }
  }

  // Related books (same category)
  const relatedBooks = await prisma.book.findMany({
    where: {
      isPublished: true,
      categoryId: book.categoryId,
      id: { not: book.id },
    },
    take: 4,
    include: {
      category: true,
      reviews: { select: { rating: true } },
    },
  })

  const avgRating = book.reviews.length
    ? book.reviews.reduce((s, r) => s + r.rating, 0) / book.reviews.length
    : 0

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        
        {/* Book Header Section */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 mb-16">
          
          {/* Cover Column */}
          <div className="md:col-span-5 lg:col-span-4 flex justify-center">
            <div className="relative w-full max-w-sm aspect-[3/4] rounded-2xl overflow-hidden glass border border-primary/30 shadow-purple-lg">
              {book.cover ? (
                <ImageWithFallback
                  src={book.cover}
                  alt={book.title}
                  className="object-cover"
                  fallback={
                    <div className="flex flex-col items-center justify-center">
                      <span className="text-8xl mb-4">📖</span>
                      <span className="text-gray-400 text-sm">{book.title}</span>
                    </div>
                  }
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-dark-50">
                  <span className="text-8xl mb-4">📖</span>
                  <span className="text-gray-400 text-sm">{book.title}</span>
                </div>
              )}

              {/* Status Badge */}
              <div className="absolute top-3 right-3 flex flex-col gap-1">
                {book.isFree ? (
                  <span className="badge-free px-3 py-1 text-xs">مجاني</span>
                ) : (
                  <span className="badge-paid px-3 py-1 text-xs">{formatPrice(book.price)}</span>
                )}
              </div>
            </div>
          </div>

          {/* Details Column */}
          <div className="md:col-span-7 lg:col-span-8 flex flex-col justify-between">
            <div>
              {/* Category & Featured */}
              <div className="flex items-center gap-2 mb-3">
                {book.category && (
                  <Link
                    href={`/categories/${book.category.slug}`}
                    className="text-xs font-semibold px-3 py-1 rounded-full bg-primary/20 text-primary-300 border border-primary/30 hover:bg-primary/30 transition-colors"
                  >
                    {book.category.name}
                  </Link>
                )}
                {book.isFeatured && (
                  <span className="badge-featured px-2.5 py-0.5 text-xs">كتاب مميز</span>
                )}
              </div>

              {/* Title & Author */}
              <h1 className="text-2xl sm:text-4xl font-black text-white mb-2 leading-tight">
                {book.title}
              </h1>
              <p className="text-base sm:text-lg text-primary-300 font-medium mb-4">
                المؤلف: {book.author}
              </p>

              {/* Rating & Reads */}
              <div className="flex items-center gap-6 py-3 border-y border-white/5 mb-6 text-sm text-gray-300">
                <div className="flex items-center gap-1.5">
                  <span className="text-amber-400">★</span>
                  <span className="font-bold text-white">{avgRating ? avgRating.toFixed(1) : 'لا يوجد'}</span>
                  <span className="text-xs text-gray-500">({book.reviews.length} تقييم)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span>👁️</span>
                  <span>{book.readCount} قراءة</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span>📄</span>
                  <span>{book.pages ? `${book.pages} صفحة` : 'غير محدد'}</span>
                </div>
              </div>

              {/* Description */}
              <div className="mb-8">
                <h3 className="text-sm font-semibold text-gray-300 mb-2">نبذة عن الكتاب:</h3>
                <p className="text-gray-400 text-sm sm:text-base leading-relaxed whitespace-pre-line">
                  {book.description || 'لا يوجد وصف متاح لهذا الكتاب حالياً.'}
                </p>
              </div>

              {/* Specs Table */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-xl glass border border-white/5 mb-8 text-xs">
                <div>
                  <span className="text-gray-500 block">الصيغة</span>
                  <span className="font-semibold text-white">PDF إلكتروني</span>
                </div>
                <div>
                  <span className="text-gray-500 block">اللغة</span>
                  <span className="font-semibold text-white">{book.language === 'ar' ? 'العربية' : book.language}</span>
                </div>
                <div>
                  <span className="text-gray-500 block">تاريخ الإضافة</span>
                  <span className="font-semibold text-white">{formatDate(book.createdAt)}</span>
                </div>
                <div>
                  <span className="text-gray-500 block">التحميل المباشر</span>
                  <span className="font-semibold text-white">{book.allowDownload ? 'متاح' : 'قراءة فقط'}</span>
                </div>
              </div>
            </div>

            {/* Actions (Client component for cart / reading) */}
            <BookActionButtons
              bookId={book.id}
              title={book.title}
              author={book.author}
              cover={book.cover}
              price={book.price}
              isFree={book.isFree}
              hasPurchased={hasPurchased}
            />
          </div>
        </div>

        {/* Explanatory Videos Section */}
        {book.videos.length > 0 && (
          <div className="mb-16">
            <h2 className="section-title mb-6">فيديوهات شرح هذا الكتاب 🎬</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {book.videos.map(video => (
                <div key={video.id} className="glass rounded-2xl overflow-hidden border border-white/5 p-4">
                  <div className="aspect-video mb-3 rounded-xl overflow-hidden bg-black/40 relative">
                    {video.youtubeUrl ? (
                      <iframe
                        src={`https://www.youtube.com/embed/${video.youtubeUrl.split('v=')[1] || video.youtubeUrl.split('/').pop()}`}
                        title={video.title}
                        className="w-full h-full border-0"
                        allowFullScreen
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl">🎬</div>
                    )}
                  </div>
                  <h3 className="font-bold text-white text-sm mb-1">{video.title}</h3>
                  {video.description && (
                    <p className="text-xs text-gray-400 line-clamp-2">{video.description}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Reviews Section */}
        <ReviewSection
          bookId={book.id}
          reviews={book.reviews}
          userRating={book.reviews.find(r => r.userId === userId)?.rating}
        />

        {/* Related Books */}
        {relatedBooks.length > 0 && (
          <div className="mt-16">
            <h2 className="section-title mb-6">كتب قد تعجبك ✨</h2>
            <div className="books-grid">
              {relatedBooks.map(b => (
                <BookCard key={b.id} book={b} />
              ))}
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  )
}

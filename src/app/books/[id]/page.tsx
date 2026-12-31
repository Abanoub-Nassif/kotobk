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
import { BookOpen, Eye, FileText, Film, Sparkles, Star } from 'lucide-react'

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
<div className="container-page py-12">

        {/* Book Header Section */}
        <div className="mb-16 grid grid-cols-1 gap-8 md:grid-cols-12 lg:gap-12">

          {/* Cover Column */}
          <div className="md:col-span-5 lg:col-span-4 flex justify-center">
<div className="sticky top-24 relative w-full max-w-[380px] aspect-[3/4] overflow-hidden rounded-lg border bg-white" style={{ borderColor: 'var(--border)', boxShadow: 'var(--shadow-lg)' }}>
              {book.cover ? (
                <ImageWithFallback
                  src={book.cover}
                  alt={book.title}
                  className="object-cover"
                  fallback={
                    <div className="flex flex-col items-center justify-center">
<BookOpen className="w-4 h-4" strokeWidth={1.75} />
<span className="text-ink-muted text-sm">{book.title}</span>
</div>
                  }
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-dark-50">
<BookOpen className="w-4 h-4" strokeWidth={1.75} />
<span className="text-ink-muted text-sm">{book.title}</span>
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
                    className="text-xs font-semibold text-primary hover:bg-primary/30 transition-colors"
                  >
                    {book.category.name}
                  </Link>
                )}
                {book.isFeatured && (
                  <span className="badge-featured px-2.5 py-0.5 text-xs">كتاب مميز</span>
                )}
              </div>

              {/* Title & Author */}
              <h1 className="mb-2 font-extrabold text-ink" style={{ fontSize: 'clamp(28px, 3.4vw, 40px)', lineHeight: 1.15, letterSpacing: '-0.01em' }}>
                {book.title}
              </h1>
<p className="text-base sm:text-lg text-primary font-medium mb-4">
                المؤلف: {book.author}
              </p>

              {/* Rating & Reads */}
              <div className="flex items-center gap-6 py-3 border-y border-black/[0.06] mb-6 text-sm text-ink-muted">
<div className="flex items-center gap-1.5">
<Star className="w-4 h-4 text-amber-400" strokeWidth={0} fill="currentColor" />
<span className="font-bold text-ink">{avgRating ? avgRating.toFixed(1) : 'لا يوجد'}</span>
<span className="text-xs text-ink-faint">({book.reviews.length} تقييم)</span>
</div>
<div className="flex items-center gap-1.5">
<Eye className="w-4 h-4" strokeWidth={1.75} />
<span>{book.readCount} قراءة</span>
</div>
<div className="flex items-center gap-1.5">
<FileText className="w-4 h-4" strokeWidth={1.75} />
<span>{book.pages ? `${book.pages} صفحة` : 'غير محدد'}</span>
</div>
</div>

              {/* Description */}
              <div className="mb-8">
<h3 className="text-sm font-semibold text-ink-muted mb-2">نبذة عن الكتاب:</h3>
<p className="text-ink-muted text-sm sm:text-base leading-relaxed whitespace-pre-line">
                  {book.description || 'لا يوجد وصف متاح لهذا الكتاب حالياً.'}
                </p>
</div>

              {/* Specs Table */}
              <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
<div className="rounded-lg border bg-white p-4" style={{ borderColor: 'var(--border)', boxShadow: 'var(--shadow-sm)' }}>
<span className="mb-1 block text-ink2" style={{ fontSize: '13px' }}>الصيغة</span>
<span className="font-semibold text-ink" style={{ fontSize: '14px' }}>PDF إلكتروني</span>
</div>
<div className="rounded-lg border bg-white p-4" style={{ borderColor: 'var(--border)', boxShadow: 'var(--shadow-sm)' }}>
<span className="mb-1 block text-ink2" style={{ fontSize: '13px' }}>اللغة</span>
<span className="font-semibold text-ink" style={{ fontSize: '14px' }}>{book.language === 'ar' ? 'العربية' : book.language}</span>
</div>
<div className="rounded-lg border bg-white p-4" style={{ borderColor: 'var(--border)', boxShadow: 'var(--shadow-sm)' }}>
<span className="mb-1 block text-ink2" style={{ fontSize: '13px' }}>تاريخ الإضافة</span>
<span className="font-semibold text-ink" style={{ fontSize: '14px' }}>{formatDate(book.createdAt)}</span>
</div>
<div className="rounded-lg border bg-white p-4" style={{ borderColor: 'var(--border)', boxShadow: 'var(--shadow-sm)' }}>
<span className="mb-1 block text-ink2" style={{ fontSize: '13px' }}>التحميل المباشر</span>
<span className="font-semibold text-ink" style={{ fontSize: '14px' }}>{book.allowDownload ? 'متاح' : 'قراءة فقط'}</span>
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
<h2 className="section-title mb-6">فيديوهات شرح هذا الكتاب <Film className="inline w-6 h-6 align-[-3px]" strokeWidth={1.75} /></h2>
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {book.videos.map(video => (
                <div key={video.id} className="glass rounded-2xl overflow-hidden border border-black/[0.06] p-4">
<div className="aspect-video mb-3 rounded-xl overflow-hidden bg-black/40 relative">
                    {video.youtubeUrl ? (
                      <iframe
                        src={`https://www.youtube.com/embed/${video.youtubeUrl.split('v=')[1] || video.youtubeUrl.split('/').pop()}`}
                        title={video.title}
                        className="w-full h-full border-0"
                        allowFullScreen
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl"><Film className="w-8 h-8" strokeWidth={1.5} /></div>
                    )}
                  </div>
<h3 className="font-bold text-ink text-sm mb-1">{video.title}</h3>
                  {video.description && (
                    <p className="text-xs text-ink-muted line-clamp-2">{video.description}</p>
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
<h2 className="section-title mb-6">كتب قد تعجبك <Sparkles className="inline w-6 h-6 align-[-3px]" strokeWidth={1.75} /></h2>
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

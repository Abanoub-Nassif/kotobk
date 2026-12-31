import { prisma } from '@/lib/prisma'
import { formatPrice } from '@/lib/utils'
import MainLayout from '@/components/layout/MainLayout'
import HeroSection from '@/components/layout/HeroSection'
import BooksSection from '@/components/books/BooksSection'
import CategoriesSection from '@/components/layout/CategoriesSection'
import VideosSection from '@/components/layout/VideosSection'
import CTASection from '@/components/layout/CTASection'

export const dynamic = 'force-dynamic'

async function getHomeData() {
  const [latestBooks, mostRead, bestSellers, freeBooks, paidBooks, featuredBooks, categories, videos] = await Promise.all([
    prisma.book.findMany({
      where: { isPublished: true },
      orderBy: { createdAt: 'desc' },
      take: 8,
      include: { category: true, reviews: { select: { rating: true } } },
    }),
    prisma.book.findMany({
      where: { isPublished: true },
      orderBy: { readCount: 'desc' },
      take: 8,
      include: { category: true, reviews: { select: { rating: true } } },
    }),
    prisma.book.findMany({
      where: { isPublished: true, isFree: false },
      orderBy: { salesCount: 'desc' },
      take: 8,
      include: { category: true, reviews: { select: { rating: true } } },
    }),
    prisma.book.findMany({
      where: { isPublished: true, isFree: true },
      orderBy: { createdAt: 'desc' },
      take: 8,
      include: { category: true, reviews: { select: { rating: true } } },
    }),
    prisma.book.findMany({
      where: { isPublished: true, isFree: false },
      orderBy: { createdAt: 'desc' },
      take: 8,
      include: { category: true, reviews: { select: { rating: true } } },
    }),
    prisma.book.findMany({
      where: { isPublished: true, isFeatured: true },
      take: 8,
      include: { category: true, reviews: { select: { rating: true } } },
    }),
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' },
      include: { _count: { select: { books: { where: { isPublished: true } } } } },
    }),
    prisma.video.findMany({
      where: { isVisible: true },
      orderBy: { createdAt: 'desc' },
      take: 6,
      include: { book: { select: { id: true, title: true } } },
    }),
  ])

  const priceFloor = await prisma.book.aggregate({
    where: { isPublished: true, isFree: false },
    _min: { price: true },
  })

  return { latestBooks, mostRead, bestSellers, freeBooks, paidBooks, featuredBooks, categories, videos, priceFloor }
}

export default async function HomePage() {
  const { latestBooks, mostRead, bestSellers, freeBooks, paidBooks, featuredBooks, categories, videos, priceFloor } = await getHomeData()

  const startPrice =
    priceFloor._min.price != null && priceFloor._min.price > 0import { prisma } from '@/lib/prisma'
  import { formatPrice } from '@/lib/utils'
  import MainLayout from '@/components/layout/MainLayout'
  import HeroSection from '@/components/layout/HeroSection'
  import BooksSection from '@/components/books/BooksSection'
  import CategoriesSection from '@/components/layout/CategoriesSection'
  import VideosSection from '@/components/layout/VideosSection'
  import CTASection from '@/components/layout/CTASection'

  export const dynamic = 'force-dynamic'

    async function getHomeData() {
        const [latestBooks, mostRead, bestSellers, freeBooks, paidBooks, featuredBooks, categories, videos] = await Promise.all([
              prisma.book.findMany({
                      where: { isPublished: true },
                      orderBy: { createdAt: 'desc' },
                      take: 8,
                      include: { category: true, reviews: { select: { rating: true } } },
              }),
              prisma.book.findMany({
                      where: { isPublished: true },
                      orderBy: { readCount: 'desc' },
                      take: 8,
                      in
      ? formatPrice(priceFloor._min.price)
      : undefined

  return (
    <MainLayout>
      <div className="has-mobile-cta">
      <HeroSection startPrice={startPrice} />

      <BooksSection
        title="أحدث الكتب"
        subtitle="آخر ما أضيف إلى مكتبة كتبك"
        books={latestBooks}
        emptyMessage="لم تُضف كتب بعد. تابعنا للاطلاع على أحدث الإصدارات."
        viewAllHref="/books"
      />

      {mostRead.length > 0 && (
        <BooksSection
          title="الأكثر قراءة"
          subtitle="الكتب التي يتهافت عليها القراء"
          books={mostRead}
          viewAllHref="/books?sort=mostRead"
        />
      )}

      {bestSellers.length > 0 && (
        <BooksSection
          title="الأكثر مبيعًا"
          subtitle="أكثر الكتب المدفوعة مبيعًا"
          books={bestSellers}
          viewAllHref="/books?sort=bestSeller"
        />
      )}

      <CategoriesSection categories={categories} />

      {freeBooks.length > 0 && (
        <BooksSection
          title="الكتب المجانية"
          subtitle="اقرأها مجانًا دون أي رسوم"
          books={freeBooks}
          viewAllHref="/books?filter=free"
        />
      )}

      {paidBooks.length > 0 && (
        <BooksSection
          title="الكتب المدفوعة"
          subtitle="محتوى حصري بأسعار مناسبة"
          books={paidBooks}
          viewAllHref="/books?filter=paid"
        />
      )}

      {featuredBooks.length > 0 && (
        <BooksSection
          title="الكتب المميزة"
          subtitle="اختيارات خاصة من فريق كتبك"
          books={featuredBooks}
          viewAllHref="/books?filter=featured"
        />
      )}

      {videos.length > 0 && (
        <VideosSection videos={videos} />
      )}

      <CTASection />
      </div>
    </MainLayout>
  )
}

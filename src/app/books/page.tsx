import { prisma } from '@/lib/prisma'
import MainLayout from '@/components/layout/MainLayout'
import BookCard from '@/components/books/BookCard'
import Link from 'next/link'
import { BookOpen, Gem, Gift, Star } from 'lucide-react'

export const dynamic = 'force-dynamic'

interface BooksPageProps {
  searchParams: {
    category?: string
    filter?: string // free | paid | featured
    sort?: string // latest | mostRead | bestSeller | priceAsc | priceDesc
    q?: string
  }
}

export default async function BooksPage({ searchParams }: BooksPageProps) {
  const { category, filter, sort, q } = searchParams

  const where: any = { isPublished: true }

  if (category) {
    where.category = { slug: category }
  }

  if (filter === 'free') {
    where.isFree = true
  } else if (filter === 'paid') {
    where.isFree = false
  } else if (filter === 'featured') {
    where.isFeatured = true
  }

  if (q) {
    where.OR = [
      { title: { contains: q } },
      { author: { contains: q } },
      { description: { contains: q } },
    ]
  }

  let orderBy: any = { createdAt: 'desc' }
  if (sort === 'mostRead') {
    orderBy = { readCount: 'desc' }
  } else if (sort === 'bestSeller') {
    orderBy = { salesCount: 'desc' }
  } else if (sort === 'priceAsc') {
    orderBy = { price: 'asc' }
  } else if (sort === 'priceDesc') {
    orderBy = { price: 'desc' }
  }

  const [books, categories] = await Promise.all([
    prisma.book.findMany({
      where,
      orderBy,
      include: {
        category: true,
        reviews: { select: { rating: true } },
      },
    }),
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' },
    }),
  ])

  return (
    <MainLayout>
<div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">

        {/* Header */}
        <div className="mb-8">
<h1 className="text-3xl sm:text-4xl font-black text-ink mb-2">
            مكتبة كتبك <BookOpen className="inline w-4 h-4 align-[-2px]" strokeWidth={1.75} />
</h1>
<p className="text-ink-muted text-sm">
            استكشف مجموعة متنوعة من الكتب والكتب الإلكترونية بصيغة PDF
          </p>
</div>

        {/* Filters Bar */}
        <div className="glass p-4 rounded-2xl border border-black/[0.06] mb-8 flex flex-wrap items-center justify-between gap-4">

          {/* Sort Selection & Category dropdown */}
          <div className="flex flex-wrap items-center gap-3">
<form method="GET" action="/books" className="flex items-center gap-2">
              {filter && <input type="hidden" name="filter" value={filter} />}
              {category && <input type="hidden" name="category" value={category} />}

              <select
                name="sort"
                defaultValue={sort || 'latest'}
                className="h-10 bg-white/70 border border-black/10 rounded-xl px-3 text-[13px] text-ink focus:outline-none focus:border-primary/40"
              >
<option value="latest">الأحدث إضافة</option>
<option value="mostRead">الأكثر قراءة</option>
<option value="bestSeller">الأكثر مبيعاً</option>
<option value="priceAsc">السعر: من الأقل للأعلى</option>
<option value="priceDesc">السعر: من الأعلى للأقل</option>
</select>
<button type="submit" className="h-10 px-4 bg-primary/10 text-primary border border-primary/25 rounded-xl text-[13px] font-semibold hover:bg-primary/15">
                ترتيب
              </button>
</form>
</div>
</div>

        {/* Categories Bar */}
        {categories.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 scrollbar-none">
<Link
              href="/books"
              className={`px-3 py-2 rounded-lg text-[13px] font-semibold whitespace-nowrap transition-all ${
                !category ? 'bg-primary/30 text-primary border border-primary/40' : 'bg-black/[0.04] text-ink-muted hover:text-ink'
              }`}
            >
              جميع التصنيفات
            </Link>
            {categories.map(cat => (
              <Link
                key={cat.id}
                href={`/books?category=${cat.slug}${filter ? `&filter=${filter}` : ''}`}
                className={`px-3 py-2 rounded-lg text-[13px] font-semibold whitespace-nowrap transition-all ${
                  category === cat.slug ? 'bg-primary/30 text-primary border border-primary/40' : 'bg-black/[0.04] text-ink-muted hover:text-ink'
                }`}
              >
                {cat.name}
              </Link>
            ))}
          </div>
        )}

        {/* Books Grid */}
        {books.length === 0 ? (
          <div className="text-center py-20 glass rounded-3xl border border-black/[0.06]">
<div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/80 border border-black/[0.06]">
              <BookOpen className="h-6 w-6 text-primary" strokeWidth={1.5} />
            </div>
<h3 className="text-xl font-bold text-ink mb-2">لا توجد كتب متاحة حالياً</h3>
<p className="text-ink-muted text-sm max-w-md mx-auto">
              لم تتم إضافة كتب مطابقة لهذا التصنيف أو الفلتر بعد. يمكنك التحقق لاحقاً أو استعراض تصنيفات أخرى.
            </p>
</div>
        ) : (
          <div className="books-grid">
            {books.map(book => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        )}
      </div>
</MainLayout>
  )
}

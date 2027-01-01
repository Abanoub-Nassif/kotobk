import { prisma } from '@/lib/prisma'
import MainLayout from '@/components/layout/MainLayout'
import BookCard from '@/components/books/BookCard'
import BookSort from '@/components/books/BookSort'
import Link from 'next/link'
import { BookOpen } from 'lucide-react'

import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'الكتب',
  description: 'كل الكتب المتاحة على كتبك، ابحث، صنّف، واقرأ أونلاين.',
}

export const dynamic = 'force-dynamic'

interface BooksPageProps {
  searchParams: {
    category?: string
    filter?: string // free | paid | featured
    sort?: string // latest | mostRead | bestSeller | priceAsc | priceDesc
    q?: string
    page?: string
  }
}

export default async function BooksPage({ searchParams }: BooksPageProps) {
  const { category, filter, sort, q } = searchParams
  const PER_PAGE = 24
  const page = Math.max(1, Number(searchParams.page || '1') || 1)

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

  const [books, categories, totalBooks] = await Promise.all([
    prisma.book.findMany({
      where,
      orderBy,
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
      include: {
        category: true,
        reviews: { select: { rating: true } },
      },
    }),
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' },
    }),
    prisma.book.count({ where }),
  ])

  const totalPages = Math.max(1, Math.ceil(totalBooks / PER_PAGE))
  const pageHref = (n: number) => {
    const params = new URLSearchParams()
    if (category) params.set('category', category)
    if (filter) params.set('filter', filter)
    if (sort) params.set('sort', sort)
    if (q) params.set('q', q)
    if (n > 1) params.set('page', String(n))
    const qs = params.toString()
    return qs ? `/books?${qs}` : '/books'
  }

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

        {/* شريط الأدوات: الترتيب + عدد النتائج */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <BookSort value={sort || 'latest'} />
            <span className="text-ink2" style={{ fontSize: '13px' }}>
              {totalBooks} نتيجة
            </span>
          </div>
          {(filter || category || q) && (
            <Link href="/books" className="text-[13px] font-semibold text-accent-strong hover:underline">
              مسح الفلاتر
            </Link>
          )}
        </div>

        {/* Categories Bar */}
        {categories.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 scrollbar-none">
<Link
              href="/books"
              className={`inline-flex h-8 items-center rounded-full border px-4 text-[13px] font-semibold whitespace-nowrap transition-colors ${
                !category
                  ? 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1D5FD0]'
                  : 'border-black/[0.06] bg-white text-ink2 hover:bg-[#F5F7FA]'
              }`}
            >
              جميع التصنيفات
            </Link>
            {categories.map(cat => (
              <Link
                key={cat.id}
                href={`/books?category=${cat.slug}${filter ? `&filter=${filter}` : ''}`}
                className={`inline-flex h-8 items-center rounded-full border px-4 text-[13px] font-semibold whitespace-nowrap transition-colors ${
                  category === cat.slug
                    ? 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1D5FD0]'
                    : 'border-black/[0.06] bg-white text-ink2 hover:bg-[#F5F7FA]'
                }`}
              >
                {cat.name}
              </Link>
            ))}
          </div>
        )}

        {/* Books Grid */}
        {books.length === 0 ? (
          <div className="mx-auto flex min-h-[240px] w-full max-w-lg flex-col items-center justify-center rounded-xl border bg-white px-6 py-12 text-center" style={{ borderColor: 'var(--border)', boxShadow: 'var(--shadow-sm)' }}>
            <div className="mb-5 flex h-24 w-24 items-center justify-center rounded-full" style={{ background: 'var(--accent-soft)' }}>
              <BookOpen className="h-14 w-14" style={{ color: 'var(--accent-strong)' }} strokeWidth={1.4} />
            </div>
            <h3 className="mb-2 font-bold text-ink" style={{ fontSize: '24px' }}>لا توجد كتب متاحة حاليًا</h3>
            <p className="mb-6 text-ink2" style={{ fontSize: '16px', lineHeight: 1.75 }}>
              مفيش كتب مطابقة للفلتر ده. جرّب تصنيف تاني أو ارجع لكل الكتب.
            </p>
            <Link href="/books" className="btn-primary">كل الكتب</Link>
          </div>
        ) : (
          <div className="books-grid">
            {books.map(book => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <nav className="mt-10 flex items-center justify-center gap-2">
            {Array.from({ length: totalPages }).map((_, i) => {
              const n = i + 1
              const active = n === page
              return (
                <Link
                  key={n}
                  href={pageHref(n)}
                  className="inline-flex h-10 min-w-10 items-center justify-center rounded-md border px-3 font-semibold transition-colors"
                  style={{
                    fontSize: '14px',
                    borderColor: active ? 'var(--accent)' : 'var(--border)',
                    background: active ? 'var(--accent)' : '#FFFFFF',
                    color: active ? '#FFFFFF' : 'var(--text-secondary)',
                  }}
                >
                  {n}
                </Link>
              )
            })}
          </nav>
        )}
      </div>
</MainLayout>
  )
}

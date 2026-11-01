import { prisma } from '@/lib/prisma'
import MainLayout from '@/components/layout/MainLayout'
import BookCard from '@/components/books/BookCard'
import Link from 'next/link'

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
          <h1 className="text-3xl sm:text-4xl font-black text-white mb-2">
            مكتبة كتبك 📚
          </h1>
          <p className="text-gray-400 text-sm">
            استكشف مجموعة متنوعة من الكتب والكتب الإلكترونية بصيغة PDF
          </p>
        </div>

        {/* Filters Bar */}
        <div className="glass p-4 rounded-2xl border border-white/5 mb-8 flex flex-wrap items-center justify-between gap-4">
          
          {/* Quick Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/books"
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                !filter ? 'bg-primary text-white shadow-purple' : 'bg-white/5 text-gray-400 hover:text-white'
              }`}
            >
              الكل
            </Link>
            <Link
              href="/books?filter=free"
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                filter === 'free' ? 'bg-emerald-600 text-white' : 'bg-white/5 text-gray-400 hover:text-white'
              }`}
            >
              🎁 كتب مجانية
            </Link>
            <Link
              href="/books?filter=paid"
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                filter === 'paid' ? 'bg-amber-600 text-white' : 'bg-white/5 text-gray-400 hover:text-white'
              }`}
            >
              💎 كتب مدفوعة
            </Link>
            <Link
              href="/books?filter=featured"
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                filter === 'featured' ? 'bg-primary text-white' : 'bg-white/5 text-gray-400 hover:text-white'
              }`}
            >
              ⭐ مميزة
            </Link>
          </div>

          {/* Sort Selection & Category dropdown */}
          <div className="flex flex-wrap items-center gap-3">
            <form method="GET" action="/books" className="flex items-center gap-2">
              {filter && <input type="hidden" name="filter" value={filter} />}
              {category && <input type="hidden" name="category" value={category} />}
              
              <select
                name="sort"
                defaultValue={sort || 'latest'}
                className="bg-dark-50 border border-primary/30 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none"
              >
                <option value="latest">الأحدث إضافة</option>
                <option value="mostRead">الأكثر قراءة</option>
                <option value="bestSeller">الأكثر مبيعاً</option>
                <option value="priceAsc">السعر: من الأقل للأعلى</option>
                <option value="priceDesc">السعر: من الأعلى للأقل</option>
              </select>
              <button type="submit" className="px-3 py-1.5 bg-primary/20 text-primary-300 rounded-xl text-xs hover:bg-primary/30">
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
              className={`px-3 py-1 rounded-lg text-xs whitespace-nowrap transition-all ${
                !category ? 'bg-primary/30 text-primary-200 border border-primary/40' : 'bg-white/5 text-gray-400 hover:text-white'
              }`}
            >
              جميع التصنيفات
            </Link>
            {categories.map(cat => (
              <Link
                key={cat.id}
                href={`/books?category=${cat.slug}${filter ? `&filter=${filter}` : ''}`}
                className={`px-3 py-1 rounded-lg text-xs whitespace-nowrap transition-all ${
                  category === cat.slug ? 'bg-primary/30 text-primary-200 border border-primary/40' : 'bg-white/5 text-gray-400 hover:text-white'
                }`}
              >
                {cat.name}
              </Link>
            ))}
          </div>
        )}

        {/* Books Grid */}
        {books.length === 0 ? (
          <div className="text-center py-20 glass rounded-3xl border border-white/5">
            <div className="text-6xl mb-4">📚</div>
            <h3 className="text-xl font-bold text-white mb-2">لا توجد كتب متاحة حالياً</h3>
            <p className="text-gray-400 text-sm max-w-md mx-auto">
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

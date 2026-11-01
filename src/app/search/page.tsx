import { prisma } from '@/lib/prisma'
import MainLayout from '@/components/layout/MainLayout'
import BookCard from '@/components/books/BookCard'

interface SearchPageProps {
  searchParams: {
    q?: string
    category?: string
    filter?: string
    sort?: string
  }
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q = '', category, filter, sort } = searchParams

  const where: any = { isPublished: true }

  if (q.trim()) {
    where.OR = [
      { title: { contains: q.trim() } },
      { author: { contains: q.trim() } },
      { description: { contains: q.trim() } },
    ]
  }

  if (category) {
    where.category = { slug: category }
  }

  if (filter === 'free') {
    where.isFree = true
  } else if (filter === 'paid') {
    where.isFree = false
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        
        {/* Search Input Box */}
        <div className="glass p-6 sm:p-10 rounded-3xl border border-primary/20 shadow-purple mb-10">
          <h1 className="text-2xl sm:text-3xl font-black text-white mb-4 text-center">
            البحث في مكتبة كتبك 🔍
          </h1>

          <form method="GET" action="/search" className="max-w-2xl mx-auto flex gap-2">
            <input
              type="text"
              name="q"
              defaultValue={q}
              placeholder="ابحث باسم الكتاب، المؤلف، أو كلمة في الوصف..."
              className="input-dark text-sm flex-1"
            />
            <button type="submit" className="btn-primary px-6 py-3 rounded-xl font-bold text-xs whitespace-nowrap">
              بحث
            </button>
          </form>

          {/* Filters Form */}
          <form method="GET" action="/search" className="max-w-2xl mx-auto mt-4 flex flex-wrap items-center justify-between gap-3 text-xs">
            <input type="hidden" name="q" value={q} />

            <div className="flex items-center gap-2">
              <span className="text-gray-400">التصنيف:</span>
              <select
                name="category"
                defaultValue={category || ''}
                className="bg-dark border border-white/10 rounded-lg px-2 py-1 text-white text-xs"
              >
                <option value="">جميع التصنيفات</option>
                {categories.map(c => (
                  <option key={c.id} value={c.slug}>{c.name}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-gray-400">النوع:</span>
              <select
                name="filter"
                defaultValue={filter || ''}
                className="bg-dark border border-white/10 rounded-lg px-2 py-1 text-white text-xs"
              >
                <option value="">الكل</option>
                <option value="free">مجاني فقط</option>
                <option value="paid">مدفوع فقط</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-gray-400">الترتيب:</span>
              <select
                name="sort"
                defaultValue={sort || 'latest'}
                className="bg-dark border border-white/10 rounded-lg px-2 py-1 text-white text-xs"
              >
                <option value="latest">الأحدث</option>
                <option value="mostRead">الأكثر قراءة</option>
                <option value="bestSeller">الأكثر مبيعاً</option>
                <option value="priceAsc">السعر: تصاعدي</option>
                <option value="priceDesc">السعر: تنازلي</option>
              </select>
            </div>

            <button type="submit" className="text-primary-300 hover:underline">تطبيق الفلاتر</button>
          </form>
        </div>

        {/* Results Info */}
        <div className="mb-6 flex items-center justify-between text-xs text-gray-400">
          <span>نتائج البحث: {books.length} كتاب</span>
          {q && <span>كلمة البحث: &quot;{q}&quot;</span>}
        </div>

        {/* Grid */}
        {books.length === 0 ? (
          <div className="glass p-16 rounded-3xl border border-white/5 text-center">
            <span className="text-5xl mb-3 block">🔎</span>
            <h3 className="text-lg font-bold text-white mb-2">لم يتم العثور على أي كتاب</h3>
            <p className="text-gray-400 text-xs max-w-sm mx-auto">
              جرب البحث بكلمات أخرى أو اختر تصفح جميع التصنيفات.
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

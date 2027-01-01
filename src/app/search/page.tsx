import { prisma } from '@/lib/prisma'
import MainLayout from '@/components/layout/MainLayout'
import BookCard from '@/components/books/BookCard'
import { Search } from 'lucide-react'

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
        <div className="mb-10 rounded-xl border bg-white p-6 sm:p-10" style={{ borderColor: 'var(--border)', boxShadow: 'var(--shadow-sm)' }}>
<h1 className="text-2xl sm:text-3xl font-black text-ink mb-4 text-center">
            البحث في مكتبة كتبك <Search className="inline w-4 h-4 align-[-2px]" strokeWidth={1.75} />
</h1>
<form method="GET" action="/search" className="max-w-2xl mx-auto flex gap-2">
<input
              type="text"
              name="q"
              defaultValue={q}
              placeholder="ابحث باسم الكتاب، المؤلف، أو كلمة في الوصف..."
              className="input-dark flex-1" style={{ height: '56px', borderRadius: '12px', fontSize: '15px' }}
            />
<button type="submit" className="btn-primary px-6 py-3 rounded-xl font-bold text-xs whitespace-nowrap">
              بحث
            </button>
</form>

          {/* Filters Form */}
          <form method="GET" action="/search" className="max-w-2xl mx-auto mt-4 flex flex-wrap items-center justify-between gap-3 text-xs">
<input type="hidden" name="q" value={q} />
<div className="flex items-center gap-2">
<span className="text-ink-muted">التصنيف:</span>
<select
                name="category"
                defaultValue={category || ''}
                className="bg-dark border border-black/[0.08] rounded-lg px-2 py-1 text-ink text-xs"
              >
<option value="">جميع التصنيفات</option>
                {categories.map(c => (
                  <option key={c.id} value={c.slug}>{c.name}</option>
                ))}
              </select>
</div>
<div className="flex items-center gap-2">
<span className="text-ink-muted">النوع:</span>
<select
                name="filter"
                defaultValue={filter || ''}
                className="bg-dark border border-black/[0.08] rounded-lg px-2 py-1 text-ink text-xs"
              >
<option value="">الكل</option>
<option value="free">مجاني فقط</option>
<option value="paid">مدفوع فقط</option>
</select>
</div>
<div className="flex items-center gap-2">
<span className="text-ink-muted">الترتيب:</span>
<select
                name="sort"
                defaultValue={sort || 'latest'}
                className="bg-dark border border-black/[0.08] rounded-lg px-2 py-1 text-ink text-xs"
              >
<option value="latest">الأحدث</option>
<option value="mostRead">الأكثر قراءة</option>
<option value="bestSeller">الأكثر مبيعاً</option>
<option value="priceAsc">السعر: تصاعدي</option>
<option value="priceDesc">السعر: تنازلي</option>
</select>
</div>
<button type="submit" className="text-primary hover:underline">تطبيق الفلاتر</button>
</form>
</div>

        {/* Results Info */}
        <div className="mb-6 flex items-center justify-between text-xs text-ink-muted">
<span>نتائج البحث: {books.length} كتاب</span>
          {q && <span>كلمة البحث: &quot;{q}&quot;</span>}
        </div>

        {/* Grid */}
        {books.length === 0 ? (
          <div className="glass p-16 rounded-3xl border border-black/[0.06] text-center">
<Search className="w-4 h-4" strokeWidth={1.75} />
<h3 className="text-lg font-bold text-ink mb-2">لم يتم العثور على أي كتاب</h3>
<p className="text-ink-muted text-xs max-w-sm mx-auto">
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

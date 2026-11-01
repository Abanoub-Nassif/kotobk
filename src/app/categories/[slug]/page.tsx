import { prisma } from '@/lib/prisma'
import MainLayout from '@/components/layout/MainLayout'
import BookCard from '@/components/books/BookCard'
import { notFound } from 'next/navigation'
import Link from 'next/link'

interface CategoryPageProps {
  params: { slug: string }
}

export default async function CategoryDetailPage({ params }: CategoryPageProps) {
  const category = await prisma.category.findUnique({
    where: { slug: params.slug },
    include: {
      books: {
        where: { isPublished: true },
        include: {
          category: true,
          reviews: { select: { rating: true } },
        },
        orderBy: { createdAt: 'desc' },
      },
    },
  })

  if (!category) {
    notFound()
  }

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-gray-400 mb-6">
          <Link href="/" className="hover:text-white">الرئيسية</Link>
          <span>/</span>
          <Link href="/categories" className="hover:text-white">التصنيفات</Link>
          <span>/</span>
          <span className="text-primary-300 font-semibold">{category.name}</span>
        </div>

        {/* Header */}
        <div className="glass p-6 sm:p-10 rounded-3xl border border-primary/20 shadow-purple mb-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="text-4xl">{category.icon || '📂'}</span>
                <h1 className="text-2xl sm:text-4xl font-black text-white">
                  {category.name}
                </h1>
              </div>
              {category.description && (
                <p className="text-gray-400 text-sm max-w-2xl leading-relaxed">
                  {category.description}
                </p>
              )}
            </div>
            <div className="text-left">
              <span className="inline-block px-4 py-2 rounded-xl bg-primary/20 text-primary-300 font-bold text-sm border border-primary/30">
                {category.books.length} كتاب متاح
              </span>
            </div>
          </div>
        </div>

        {/* Books Grid */}
        {category.books.length === 0 ? (
          <div className="text-center py-20 glass rounded-3xl border border-white/5">
            <div className="text-6xl mb-4">📚</div>
            <h3 className="text-xl font-bold text-white mb-2">لا توجد كتب في هذا التصنيف بعد</h3>
            <p className="text-gray-400 text-sm">سيتم إضافة كتب جديدة قريباً لهذا القسم.</p>
          </div>
        ) : (
          <div className="books-grid">
            {category.books.map(book => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  )
}

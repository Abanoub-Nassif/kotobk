import { prisma } from '@/lib/prisma'
import MainLayout from '@/components/layout/MainLayout'
import BookCard from '@/components/books/BookCard'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { categoryIcon } from '@/components/CategoryIcon'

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

  const Icon = categoryIcon(category.icon, category.slug)

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-ink-faint mb-8">
          <Link href="/" className="hover:text-ink transition-colors">الرئيسية</Link>
          <span>/</span>
          <Link href="/categories" className="hover:text-ink transition-colors">التصنيفات</Link>
          <span>/</span>
          <span className="text-ink">{category.name}</span>
        </div>

        {/* Header */}
        <div className="border-b border-black/[0.08] pb-8 mb-10 text-right">
          <div className="flex items-center gap-3 mb-3">
            <Icon className="w-6 h-6 text-ink-muted" strokeWidth={1.5} />
            <h1 className="type-title font-display font-bold text-ink">{category.name}</h1>
          </div>
          {category.description && (
            <p className="type-body text-ink-muted max-w-2xl mb-3">{category.description}</p>
          )}
          <p className="text-ink-faint text-sm">{category.books.length} كتاب متاح</p>
        </div>

        {/* Books Grid */}
        {category.books.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-ink-muted type-body">لا توجد كتب في هذا التصنيف بعد</p>
            <p className="text-ink-faint text-sm mt-2">سيتم إضافة كتب جديدة قريباً لهذا القسم.</p>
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

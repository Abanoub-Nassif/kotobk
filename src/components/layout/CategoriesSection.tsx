import Link from 'next/link'
import ImageWithFallback from '@/components/ImageWithFallback'

interface Category {
  id: string
  name: string
  slug: string
  image: string | null
  icon: string | null
  _count: { books: number }
}

const categoryIcons: Record<string, string> = {
  'horror': '👻', 'mystery': '🔍', 'detective': '🕵️', 'adventure': '⚔️',
  'history': '📜', 'sci-fi': '🚀', 'novels': '📖', 'self-help': '💡',
  'education': '🎓', 'culture': '🌍', 'default': '📚',
}

export default function CategoriesSection({ categories }: { categories: Category[] }) {
  return (
    <section className="py-12 bg-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="section-title">تصنيفات الكتب</h2>
            <p className="section-subtitle">اختر تصنيفك المفضل وابدأ رحلة القراءة</p>
          </div>
          <Link href="/categories" className="btn-secondary text-sm px-4 py-2">
            عرض الكل
          </Link>
        </div>

        {categories.length === 0 ? (
          <div className="text-center py-16 glass rounded-2xl border border-white/5">
            <div className="text-6xl mb-4">📂</div>
            <p className="text-gray-400">لا توجد تصنيفات بعد</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {categories.map((cat, i) => (
              <Link
                key={cat.id}
                href={`/categories/${cat.slug}`}
                className="group glass rounded-2xl overflow-hidden border border-white/5 hover:border-primary/40 transition-all duration-300 hover:shadow-card-hover"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <div className="relative h-24 bg-gradient-to-br from-dark-50 to-dark-100 overflow-hidden">
                  {cat.image ? (
                    <ImageWithFallback
                      src={cat.image}
                      alt={cat.name}
                      className="object-cover opacity-60 group-hover:opacity-80 transition-opacity group-hover:scale-105 transition-transform duration-500"
                      fallback={
                        <span className="text-4xl opacity-60">
                          {cat.icon || categoryIcons.default}
                        </span>
                      }
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="text-4xl opacity-60 group-hover:opacity-100 transition-opacity group-hover:scale-110 transform duration-300">
                        {cat.icon || categoryIcons['default']}
                      </span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-dark/80 to-transparent" />
                </div>
                <div className="p-3">
                  <h3 className="text-white font-semibold text-sm group-hover:text-primary-300 transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-gray-500 text-xs mt-0.5">
                    {cat._count.books} كتاب
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

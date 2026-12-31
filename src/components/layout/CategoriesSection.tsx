import Link from 'next/link'
import ImageWithFallback from '@/components/ImageWithFallback'
import { ArrowLeft, Ghost, Search, Fingerprint, Swords, ScrollText, Rocket, BookOpen, Lightbulb, GraduationCap, Globe, Library } from 'lucide-react'

interface Category {
  id: string
  name: string
  slug: string
  image: string | null
  icon: string | null
  _count: { books: number }
}

const categoryIcons: Record<string, any> = {
  'horror': Ghost, 'mystery': Search, 'detective': Fingerprint, 'adventure': Swords,
  'history': ScrollText, 'sci-fi': Rocket, 'novels': BookOpen, 'self-help': Lightbulb,
  'education': GraduationCap, 'culture': Globe, 'default': Library,
}

export default function CategoriesSection({ categories }: { categories: Category[] }) {
  return (
    <section className="py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div className="text-right">
            <h2 className="section-title">تصنيفات الكتب</h2>
            <p className="section-subtitle">اختر تصنيفك المفضل وابدأ رحلة القراءة</p>
          </div>
          <Link href="/categories" className="link-quiet shrink-0">
            عرض الكل
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>

        {categories.length === 0 ? (
          <div className="text-center py-16 glass rounded-2xl">
            <p className="text-ink-muted type-body">لا توجد تصنيفات بعد</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-8">
            {categories.map((cat) => {
              const Icon = categoryIcons[cat.icon || ''] || categoryIcons['default']
              return (
                <Link key={cat.id} href={`/categories/${cat.slug}`} className="group block text-right">
                  <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-dark-50">
                    {cat.image ? (
                      <ImageWithFallback
                        src={cat.image}
                        alt={cat.name}
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        fallback={<Icon className="w-8 h-8 text-ink-faint" strokeWidth={1.5} />}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Icon className="w-8 h-8 text-ink-faint group-hover:text-ink-muted transition-colors" strokeWidth={1.5} />
                      </div>
                    )}
                  </div>
                  <h3 className="text-ink font-semibold text-sm mt-3 group-hover:text-primary transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-ink-faint text-xs mt-0.5">{cat._count.books} كتاب</p>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}

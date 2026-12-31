import { prisma } from '@/lib/prisma'
import MainLayout from '@/components/layout/MainLayout'
import Link from 'next/link'
import ImageWithFallback from '@/components/ImageWithFallback'
import { ArrowLeft } from 'lucide-react'
import { categoryIcon } from '@/components/CategoryIcon'

// صفحة عامة: تتخزن وتتجدد كل دقيقة بدل ما تتبني من الداتابيز مع كل زيارة
export const revalidate = 60

export default async function CategoriesPage() {
  const categories = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: { order: 'asc' },
    include: {
      _count: {
        select: {
          books: { where: { isPublished: true } },
        },
      },
    },
  })

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12">
        <div className="mb-10 text-right">
          <h1 className="type-title font-display font-bold text-ink mb-2">تصنيفات الكتب</h1>
          <p className="type-body text-ink-muted max-w-xl">
            تصفح مكتبتنا المنظمة بعناية حسب المجالات والاهتمامات، واختر ما يلهم فكرك
          </p>
        </div>

        {categories.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-ink-muted type-body">لا توجد تصنيفات حالياً</p>
            <p className="text-ink-faint text-sm mt-2">يمكن للمدير إضافة تصنيفات جديدة من لوحة التحكم.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-10">
            {categories.map(cat => {
              const Icon = categoryIcon(cat.icon, cat.slug)
              return (
                <Link key={cat.id} href={`/categories/${cat.slug}`} className="group flex items-center gap-4 sm:block text-right">
                  <div className="relative h-16 w-16 shrink-0 sm:h-auto sm:w-full sm:aspect-[16/10] rounded-xl overflow-hidden bg-white border border-black/[0.06] shadow-[0_1px_2px_rgba(9,18,30,0.05)]">
                    {cat.image ? (
                      <ImageWithFallback
                        src={cat.image}
                        alt={cat.name}
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        fallback={<Icon className="w-10 h-10 text-primary/80" strokeWidth={1.5} />}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Icon className="w-10 h-10 text-primary/80 group-hover:text-primary transition-colors" strokeWidth={1.5} />
                      </div>
                    )}
                  </div>

                  <div className="flex items-baseline justify-between gap-3 mt-3">
                    <h3 className="text-ink font-semibold text-base group-hover:text-primary transition-colors">
                      {cat.name}
                    </h3>
                    <span className="text-ink-faint text-xs shrink-0">{cat._count.books} كتاب</span>
                  </div>

                  {cat.description && (
                    <p className="text-ink-muted text-xs mt-1.5 line-clamp-2 leading-relaxed">
                      {cat.description}
                    </p>
                  )}

                  <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted group-hover:text-ink transition-colors mt-2">
                    استكشف كتب القسم
                    <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
                  </span>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </MainLayout>
  )
}

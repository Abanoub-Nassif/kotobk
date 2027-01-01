import { prisma } from '@/lib/prisma'
import MainLayout from '@/components/layout/MainLayout'
import Link from 'next/link'
import ImageWithFallback from '@/components/ImageWithFallback'
import { categoryIcon } from '@/components/CategoryIcon'

import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'التصنيفات',
  description: 'تصنيفات كتبك: روايات، تنمية بشرية، دين، تاريخ وأكثر.',
}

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
      <div className="container-page py-12">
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {categories.map(cat => {
              const Icon = categoryIcon(cat.icon, cat.slug)
              return (
                <Link
                  key={cat.id}
                  href={`/categories/${cat.slug}`}
                  className="group block rounded-lg border bg-white p-5 text-right transition-all duration-240 hover:-translate-y-0.5"
                  style={{ borderColor: 'var(--border)', boxShadow: 'var(--shadow-sm)' }}
                >
                  <div className="relative mb-4 flex h-[72px] w-[72px] shrink-0 items-center justify-center overflow-hidden rounded-full" style={{ background: 'var(--accent-soft)' }}>
                    {cat.image ? (
                      <ImageWithFallback
                        src={cat.image}
                        alt={cat.name}
                        className="object-cover"
                        fallback={<Icon className="h-6 w-6" style={{ color: 'var(--accent-strong)' }} strokeWidth={1.6} />}
                      />
                    ) : (
                      <Icon className="h-6 w-6" style={{ color: 'var(--accent-strong)' }} strokeWidth={1.6} />
                    )}
                  </div>

                  <h3 className="mb-1 font-bold text-ink" style={{ fontSize: '18px', lineHeight: 1.4 }}>
                    {cat.name}
                  </h3>

                  {cat.description && (
                    <p className="mb-3 line-clamp-2 text-ink2" style={{ fontSize: '14px', lineHeight: 1.7 }}>
                      {cat.description}
                    </p>
                  )}

                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-semibold"
                    style={{ fontSize: '12px', background: 'var(--accent-soft)', color: 'var(--accent-strong)' }}
                  >
                    {cat._count.books} كتاب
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

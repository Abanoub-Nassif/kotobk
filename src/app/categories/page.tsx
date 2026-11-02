import { prisma } from '@/lib/prisma'
import MainLayout from '@/components/layout/MainLayout'
import Link from 'next/link'
import ImageWithFallback from '@/components/ImageWithFallback'

export const dynamic = 'force-dynamic'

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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="mb-10 text-center">
          <h1 className="text-3xl sm:text-5xl font-black text-white mb-3">
            تصنيفات الكتب 📂
          </h1>
          <p className="text-gray-400 text-sm max-w-xl mx-auto">
            تصفح مكتبتنا المنظمة بعناية حسب المجالات والاهتمامات، واختر ما يلهم فكرك
          </p>
        </div>

        {categories.length === 0 ? (
          <div className="text-center py-20 glass rounded-3xl border border-white/5">
            <div className="text-6xl mb-4">📂</div>
            <h3 className="text-xl font-bold text-white mb-2">لا توجد تصنيفات حالياً</h3>
            <p className="text-gray-400 text-sm">يمكن للمدير إضافة تصنيفات جديدة من لوحة التحكم.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {categories.map(cat => (
              <Link
                key={cat.id}
                href={`/categories/${cat.slug}`}
                className="group glass rounded-2xl overflow-hidden border border-white/5 hover:border-primary/40 transition-all duration-300 hover:shadow-card-hover flex flex-col justify-between"
              >
                <div className="relative h-36 bg-dark-50 overflow-hidden">
                  {cat.image ? (
                    <ImageWithFallback
                      src={cat.image}
                      alt={cat.name}
                      className="object-cover group-hover:scale-105 transition-transform duration-500 opacity-60 group-hover:opacity-80"
                      fallback={
                        <span className="text-5xl">{cat.icon || '📚'}</span>
                      }
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary-950 to-dark-50 text-5xl">
                      {cat.icon || '📚'}
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-dark to-transparent" />
                </div>

                <div className="p-5">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg font-bold text-white group-hover:text-primary-300 transition-colors">
                      {cat.name}
                    </h3>
                    <span className="text-xs bg-primary/20 text-primary-300 px-2 py-0.5 rounded-full font-semibold">
                      {cat._count.books} كتاب
                    </span>
                  </div>

                  {cat.description && (
                    <p className="text-gray-400 text-xs line-clamp-2 mb-4 leading-relaxed">
                      {cat.description}
                    </p>
                  )}

                  <div className="flex items-center text-xs text-primary-400 font-semibold group-hover:translate-x-[-4px] transition-transform">
                    <span>استكشف كتب القسم</span>
                    <span className="mr-1">←</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  )
}

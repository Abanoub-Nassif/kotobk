import { prisma } from '@/lib/prisma'
import CategoryManager from './CategoryManager'

export const dynamic = 'force-dynamic'

export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({
    orderBy: { order: 'asc' },
    include: {
      _count: { select: { books: true } },
    },
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-white mb-1">إدارة التصنيفات 📂</h1>
        <p className="text-gray-400 text-xs">إضافة تصنيفات جديدة، تعديل أسمائها وصورها وترتيب ظهورها في الموقع</p>
      </div>

      <CategoryManager initialCategories={categories} />
    </div>
  )
}

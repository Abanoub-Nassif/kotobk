import { prisma } from '@/lib/prisma'
import CategoryManager from './CategoryManager'
import { FolderOpen } from 'lucide-react'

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
<h1 className="text-2xl sm:text-3xl font-black text-ink mb-1">إدارة التصنيفات <FolderOpen className="inline w-6 h-6 align-[-3px]" strokeWidth={1.75} /></h1>
<p className="text-ink-muted text-xs">إضافة تصنيفات جديدة، تعديل أسمائها وصورها وترتيب ظهورها في الموقع</p>
</div>
<CategoryManager initialCategories={categories} />
</div>
  )
}

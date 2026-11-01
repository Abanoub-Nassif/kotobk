import { prisma } from '@/lib/prisma'
import BookForm from '../BookForm'

export default async function NewBookPage() {
  const categories = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: { order: 'asc' },
  })

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-white mb-1">إضافة كتاب جديد 📚</h1>
        <p className="text-gray-400 text-xs">ارفع ملف الـ PDF والغلاف وحدد تفاصيل وبيانات الكتاب والأسعار</p>
      </div>

      <BookForm categories={categories} />
    </div>
  )
}

import { prisma } from '@/lib/prisma'
import BookForm from '../BookForm'
import { BookOpen } from 'lucide-react'

export default async function NewBookPage() {
  const categories = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: { order: 'asc' },
  })

  return (
    <div className="max-w-4xl mx-auto space-y-6">
<div>
<h1 className="text-2xl sm:text-3xl font-black text-ink mb-1">إضافة كتاب جديد <BookOpen className="inline w-6 h-6 align-[-3px]" strokeWidth={1.75} /></h1>
<p className="text-ink-muted text-xs">ارفع ملف الـ PDF والغلاف وحدد تفاصيل وبيانات الكتاب والأسعار</p>
</div>
<BookForm categories={categories} />
</div>
  )
}

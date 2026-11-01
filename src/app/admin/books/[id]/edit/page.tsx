import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import BookForm from '../../BookForm'

interface EditBookPageProps {
  params: { id: string }
}

export default async function EditBookPage({ params }: EditBookPageProps) {
  const [book, categories] = await Promise.all([
    prisma.book.findUnique({
      where: { id: params.id },
    }),
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' },
    }),
  ])

  if (!book) {
    notFound()
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-white mb-1">تعديل الكتاب ✏️</h1>
        <p className="text-gray-400 text-xs">تعديل بيانات: {book.title}</p>
      </div>

      <BookForm categories={categories} initialData={book} />
    </div>
  )
}

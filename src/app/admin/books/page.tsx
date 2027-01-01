import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { formatPrice } from '@/lib/utils'
import AdminBookActions from './AdminBookActions'
import ImageWithFallback from '@/components/ImageWithFallback'
import { Banknote, Book, BookOpen, Eye, Plus } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function AdminBooksPage() {
  const books = await prisma.book.findMany({
    orderBy: { createdAt: 'desc' },
    include: { category: true },
  })

  return (
    <div className="space-y-6">
<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
<div>
<h1 className="text-2xl sm:text-3xl font-black text-ink mb-1">إدارة الكتب <BookOpen className="inline w-6 h-6 align-[-3px]" strokeWidth={1.75} /></h1>
<p className="text-ink-muted text-xs">إضافة الكتب، رفع ملفات PDF، تعديل الأسعار والتصنيفات</p>
</div>
<Link
          href="/admin/books/new"
          className="btn-primary px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 w-fit shadow-purple"
        >
<Plus className="w-4 h-4" strokeWidth={1.75} />
<span>إضافة كتاب جديد</span>
</Link>
</div>

      {books.length === 0 ? (
        <div className="glass p-16 rounded-3xl border border-black/[0.06] text-center">
<BookOpen className="w-4 h-4" strokeWidth={1.75} />
<h3 className="text-lg font-bold text-ink mb-2">لم تقم بإضافة أي كتاب بعد</h3>
<p className="text-ink-muted text-xs max-w-sm mx-auto mb-6">
            المتجر فارغ تماماً وجاهز لإضافة أول كتاب لك. اضغط على الزر أدناه لبدء الرفع.
          </p>
<Link href="/admin/books/new" className="btn-primary text-xs px-6 py-3 rounded-xl font-bold inline-block">
            إضافة أول كتاب الآن
          </Link>
</div>
      ) : (
        <div className="glass rounded-2xl border border-black/[0.06] overflow-hidden">
<div className="overflow-x-auto">
<table className="w-full text-xs text-right">
<thead className="bg-black/[0.04] text-ink-muted border-b border-black/[0.06]">
<tr>
<th className="p-3">الكتاب</th>
<th className="p-3">التصنيف</th>
<th className="p-3">الحالة والنوع</th>
<th className="p-3">السعر</th>
<th className="p-3">القراءات / المبيعات</th>
<th className="p-3 text-center">إجراءات</th>
</tr>
</thead>
<tbody className="divide-y divide-white/5">
                {books.map(book => (
                  <tr key={book.id} className="text-ink-muted hover:bg-black/[0.04] transition-colors">
<td className="p-3">
<div className="flex items-center gap-3">
<div className="relative w-10 h-14 rounded-lg overflow-hidden bg-dark-50 shrink-0">
                          {book.cover ? (
                            <ImageWithFallback
                              src={book.cover}
                              alt={book.title}
                              className="object-cover"
                              fallback={<Book className="w-4 h-4" strokeWidth={1.75} />}
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-lg"><Book className="w-8 h-8" strokeWidth={1.5} /></div>
                          )}
                        </div>
<div>
<span className="font-bold text-ink block">{book.title}</span>
<span className="text-[11px] text-ink-muted">{book.author}</span>
</div>
</div>
</td>
<td className="p-3 text-primary">
                      {book.category?.name || 'بدون تصنيف'}
                    </td>
<td className="p-3">
<div className="flex flex-col gap-1 items-start">
                        {book.isFree ? (
                          <span className="badge-free text-[10px]">مجاني</span>
                        ) : (
                          <span className="badge-paid text-[10px]">مدفوع</span>
                        )}
                        <span className="text-[11px] font-semibold" style={{ color: book.isPublished ? 'var(--success)' : 'var(--text-muted)' }}>
                          {book.isPublished ? '● منشور' : '○ مخفي'}
                        </span>
</div>
</td>
<td className="p-3 font-bold text-gold">
                      {book.isFree ? 'مجاني' : formatPrice(book.price)}
                    </td>
<td className="p-3 text-ink-muted">
<span><Eye className="inline w-4 h-4 align-[-2px]" strokeWidth={1.75} /> {book.readCount} قراءة</span>
                      {!book.isFree && <span className="block text-gold"><Banknote className="inline w-4 h-4 align-[-2px]" strokeWidth={1.75} /> {book.salesCount} مبيعة</span>}
                    </td>
<td className="p-3 text-center">
<AdminBookActions bookId={book.id} isPublished={book.isPublished} />
</td>
</tr>
                ))}
              </tbody>
</table>
</div>
</div>
      )}
    </div>
  )
}

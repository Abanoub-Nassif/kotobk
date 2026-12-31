import { prisma } from '@/lib/prisma'
import { formatPrice, formatDate } from '@/lib/utils'
import Link from 'next/link'
import { BarChart3, BookOpen, CreditCard, Eye, Gem, Trophy, ShoppingBag, Users, Mail } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function AdminDashboardPage() {
  const [
    totalBooks,
    totalUsers,
    totalOrders,
    freeBooksCount,
    paidBooksCount,
    salesResult,
    mostReadBooks,
    bestSellingBooks,
    recentOrders,
    unreadMessages,
  ] = await Promise.all([
    prisma.book.count(),
    prisma.user.count(),
    prisma.order.count(),
    prisma.book.count({ where: { isFree: true } }),
    prisma.book.count({ where: { isFree: false } }),
    prisma.order.aggregate({
      where: { status: 'paid' },
      _sum: { total: true },
    }),
    prisma.book.findMany({
      orderBy: { readCount: 'desc' },
      take: 5,
    }),
    prisma.book.findMany({
      where: { isFree: false },
      orderBy: { salesCount: 'desc' },
      take: 5,
    }),
    prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { name: true, email: true } },
        items: { include: { book: { select: { title: true } } } },
      },
    }),
    prisma.contactMessage.count({ where: { isRead: false } }).catch(() => 0),
  ])

  const totalSales = salesResult._sum.total || 0

  const statCards = [
    { title: 'إجمالي الكتب', value: totalBooks, icon: BookOpen, desc: `${freeBooksCount} مجاني / ${paidBooksCount} مدفوع` },
    { title: 'إجمالي المبيعات', value: formatPrice(totalSales), icon: CreditCard, desc: 'إجمالي الأرباح المحققة' },
    { title: 'عدد الطلبات', value: totalOrders, icon: ShoppingBag, desc: 'عمليات الشراء المسجلة' },
    { title: 'المستخدمين المسجلين', value: totalUsers, icon: Users, desc: 'القراء والعملاء النشطين' },
    { title: 'رسائل جديدة', value: unreadMessages, icon: Mail, desc: 'رسائل استفسارات واردة' },
  ]

  return (
    <div className="space-y-8">
<div>
<h1 className="text-2xl sm:text-3xl font-black text-ink mb-1">لوحة الإحصائيات والتحليلات <BarChart3 className="inline w-6 h-6 align-[-3px]" strokeWidth={1.75} /></h1>
<p className="text-ink-muted text-xs">نظرة عامة وفورية على أداء متجر كتبك</p>
</div>

      {/* Stats Cards Grid */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card, idx) => (
          <div key={idx} className="rounded-lg border bg-white p-5" style={{ borderColor: 'var(--border)', boxShadow: 'var(--shadow-sm)' }}>
            <div className="mb-4 flex items-start justify-between">
              <span className="text-ink2" style={{ fontSize: '13px' }}>{card.title}</span>
              <span className="flex h-10 w-10 items-center justify-center rounded-full" style={{ background: 'var(--accent-soft)' }}>
                <card.icon className="h-5 w-5" style={{ color: 'var(--accent-strong)' }} strokeWidth={1.75} />
              </span>
            </div>
            <div className="font-extrabold text-ink" style={{ fontSize: '28px', lineHeight: 1.2, fontVariantNumeric: 'tabular-nums' }}>{card.value}</div>
            <span className="text-ink2" style={{ fontSize: '12px' }}>{card.desc}</span>
          </div>
        ))}
      </div>

      {/* Two columns: Most Read & Best Sellers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Most Read */}
        <div className="glass p-6 rounded-2xl border border-black/[0.06]">
<div className="flex items-center justify-between mb-4">
<h2 className="font-bold text-ink text-sm">الكتب الأكثر قراءة <Eye className="inline w-6 h-6 align-[-3px]" strokeWidth={1.75} /></h2>
<Link href="/admin/books" className="text-xs text-primary hover:underline">عرض الكل</Link>
</div>
          {mostReadBooks.length === 0 ? (
            <p className="text-xs text-ink-faint py-4 text-center">لا توجد قراءات مسجلة بعد</p>
          ) : (
            <div className="space-y-3">
              {mostReadBooks.map(book => (
                <div key={book.id} className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-black/[0.04]">
<div className="flex items-center gap-2">
<BookOpen className="w-4 h-4" strokeWidth={1.75} />
<div>
<span className="font-bold text-ink block">{book.title}</span>
<span className="text-[10px] text-ink-muted">{book.author}</span>
</div>
</div>
<span className="font-bold text-primary">{book.readCount} قراءة</span>
</div>
              ))}
            </div>
          )}
        </div>

        {/* Best Sellers */}
        <div className="glass p-6 rounded-2xl border border-black/[0.06]">
<div className="flex items-center justify-between mb-4">
<h2 className="font-bold text-ink text-sm">الكتب الأكثر مبيعاً <Trophy className="inline w-6 h-6 align-[-3px]" strokeWidth={1.75} /></h2>
<Link href="/admin/books" className="text-xs text-primary hover:underline">عرض الكل</Link>
</div>
          {bestSellingBooks.length === 0 ? (
            <p className="text-xs text-ink-faint py-4 text-center">لا توجد مبيعات مسجلة بعد</p>
          ) : (
            <div className="space-y-3">
              {bestSellingBooks.map(book => (
                <div key={book.id} className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-black/[0.04]">
<div className="flex items-center gap-2">
<Gem className="w-4 h-4" strokeWidth={1.75} />
<div>
<span className="font-bold text-ink block">{book.title}</span>
<span className="text-[10px] text-ink-muted">{formatPrice(book.price)}</span>
</div>
</div>
<span className="font-bold text-gold">{book.salesCount} مبيعة</span>
</div>
              ))}
            </div>
          )}
        </div>
</div>

      {/* Recent Orders */}
      <div className="glass p-6 rounded-2xl border border-black/[0.06]">
<div className="flex items-center justify-between mb-4">
<h2 className="font-bold text-ink text-sm">أحدث طلبات الشراء <CreditCard className="inline w-6 h-6 align-[-3px]" strokeWidth={1.75} /></h2>
<Link href="/admin/orders" className="text-xs text-primary hover:underline">عرض جميع الطلبات</Link>
</div>
        {recentOrders.length === 0 ? (
          <p className="text-xs text-ink-faint py-4 text-center">لا توجد طلبات جديدة</p>
        ) : (
          <div className="overflow-x-auto">
<table className="w-full text-xs text-right">
<thead>
<tr className="border-b border-black/[0.08] text-ink-muted">
<th className="pb-2">رقم الطلب</th>
<th className="pb-2">المستخدم</th>
<th className="pb-2">الكتب</th>
<th className="pb-2">المبلغ</th>
<th className="pb-2">التاريخ</th>
</tr>
</thead>
<tbody className="divide-y divide-white/5">
                {recentOrders.map(order => (
                  <tr key={order.id} className="text-ink-muted hover:bg-black/[0.04]">
<td className="py-2.5 font-mono text-primary">{order.orderNumber}</td>
<td className="py-2.5">{order.user.name}</td>
<td className="py-2.5 text-ink-muted">{order.items.map(i => i.book.title).join(', ')}</td>
<td className="py-2.5 font-bold text-gold">{formatPrice(order.total)}</td>
<td className="py-2.5 text-ink-faint">{formatDate(order.createdAt)}</td>
</tr>
                ))}
              </tbody>
</table>
</div>
        )}
      </div>
</div>
  )
}

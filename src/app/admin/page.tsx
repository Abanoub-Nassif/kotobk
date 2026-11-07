import { prisma } from '@/lib/prisma'
import { formatPrice, formatDate } from '@/lib/utils'
import Link from 'next/link'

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
    { title: 'إجمالي الكتب', value: totalBooks, icon: '📚', desc: `${freeBooksCount} مجاني / ${paidBooksCount} مدفوع` },
    { title: 'إجمالي المبيعات', value: formatPrice(totalSales), icon: '💰', desc: 'إجمالي الأرباح المحققة' },
    { title: 'عدد الطلبات', value: totalOrders, icon: '💳', desc: 'عمليات الشراء المسجلة' },
    { title: 'المستخدمين المسجلين', value: totalUsers, icon: '👥', desc: 'القراء والعملاء النشطين' },
    { title: 'رسائل جديدة', value: unreadMessages, icon: '📬', desc: 'رسائل استفسارات واردة' },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-white mb-1">لوحة الإحصائيات والتحليلات 📊</h1>
        <p className="text-gray-400 text-xs">نظرة عامة وفورية على أداء متجر كتبك</p>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, idx) => (
          <div key={idx} className="glass p-5 rounded-2xl border border-primary/20 shadow-purple">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-gray-400 font-semibold">{card.title}</span>
              <span className="text-2xl">{card.icon}</span>
            </div>
            <div className="text-xl sm:text-2xl font-black text-white mb-1">{card.value}</div>
            <span className="text-[11px] text-primary-300">{card.desc}</span>
          </div>
        ))}
      </div>

      {/* Two columns: Most Read & Best Sellers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Most Read */}
        <div className="glass p-6 rounded-2xl border border-white/5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-white text-sm">الكتب الأكثر قراءة 👁️</h2>
            <Link href="/admin/books" className="text-xs text-primary-300 hover:underline">عرض الكل</Link>
          </div>
          {mostReadBooks.length === 0 ? (
            <p className="text-xs text-gray-500 py-4 text-center">لا توجد قراءات مسجلة بعد</p>
          ) : (
            <div className="space-y-3">
              {mostReadBooks.map(book => (
                <div key={book.id} className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-white/5">
                  <div className="flex items-center gap-2">
                    <span className="text-base">📖</span>
                    <div>
                      <span className="font-bold text-white block">{book.title}</span>
                      <span className="text-[10px] text-gray-400">{book.author}</span>
                    </div>
                  </div>
                  <span className="font-bold text-primary-300">{book.readCount} قراءة</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Best Sellers */}
        <div className="glass p-6 rounded-2xl border border-white/5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-white text-sm">الكتب الأكثر مبيعاً 🏆</h2>
            <Link href="/admin/books" className="text-xs text-primary-300 hover:underline">عرض الكل</Link>
          </div>
          {bestSellingBooks.length === 0 ? (
            <p className="text-xs text-gray-500 py-4 text-center">لا توجد مبيعات مسجلة بعد</p>
          ) : (
            <div className="space-y-3">
              {bestSellingBooks.map(book => (
                <div key={book.id} className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-white/5">
                  <div className="flex items-center gap-2">
                    <span className="text-base">💎</span>
                    <div>
                      <span className="font-bold text-white block">{book.title}</span>
                      <span className="text-[10px] text-gray-400">{formatPrice(book.price)}</span>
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
      <div className="glass p-6 rounded-2xl border border-white/5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-white text-sm">أحدث طلبات الشراء 💳</h2>
          <Link href="/admin/orders" className="text-xs text-primary-300 hover:underline">عرض جميع الطلبات</Link>
        </div>
        {recentOrders.length === 0 ? (
          <p className="text-xs text-gray-500 py-4 text-center">لا توجد طلبات جديدة</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-right">
              <thead>
                <tr className="border-b border-white/10 text-gray-400">
                  <th className="pb-2">رقم الطلب</th>
                  <th className="pb-2">المستخدم</th>
                  <th className="pb-2">الكتب</th>
                  <th className="pb-2">المبلغ</th>
                  <th className="pb-2">التاريخ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {recentOrders.map(order => (
                  <tr key={order.id} className="text-gray-300 hover:bg-white/5">
                    <td className="py-2.5 font-mono text-primary-300">{order.orderNumber}</td>
                    <td className="py-2.5">{order.user.name}</td>
                    <td className="py-2.5 text-gray-400">{order.items.map(i => i.book.title).join(', ')}</td>
                    <td className="py-2.5 font-bold text-gold">{formatPrice(order.total)}</td>
                    <td className="py-2.5 text-gray-500">{formatDate(order.createdAt)}</td>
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

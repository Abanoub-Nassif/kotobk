import { prisma } from '@/lib/prisma'
import { formatPrice, formatDate } from '@/lib/utils'

export const dynamic = 'force-dynamic'

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      user: true,
      items: {
        include: { book: true },
      },
    },
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-white mb-1">إدارة الطلبات والمبيعات 💳</h1>
        <p className="text-gray-400 text-xs">متابعة كافة عمليات الشراء وتأكيد الدفع وسجلات المشتريات</p>
      </div>

      {orders.length === 0 ? (
        <div className="glass p-16 rounded-3xl border border-white/5 text-center text-xs text-gray-400">
          <span className="text-5xl mb-3 block">💳</span>
          <h3 className="text-lg font-bold text-white mb-2">لا توجد طلبات بعد</h3>
          <p>عندما يشتري القراء كتبك المدفوعة، ستظهر تفاصيل عمليات الدفع والطلبات هنا.</p>
        </div>
      ) : (
        <div className="glass rounded-2xl border border-white/5 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-right">
              <thead className="bg-white/5 text-gray-400 border-b border-white/5">
                <tr>
                  <th className="p-3">رقم الطلب</th>
                  <th className="p-3">المشتري</th>
                  <th className="p-3">الكتب المشتراة</th>
                  <th className="p-3">المبلغ الإجمالي</th>
                  <th className="p-3">حالة الدفع</th>
                  <th className="p-3">تاريخ الطلب</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {orders.map(order => (
                  <tr key={order.id} className="text-gray-300 hover:bg-white/5">
                    <td className="p-3 font-mono text-primary-300 font-bold">{order.orderNumber}</td>
                    <td className="p-3">
                      <span className="text-white font-semibold block">{order.user.name}</span>
                      <span className="text-[10px] text-gray-500">{order.user.email}</span>
                    </td>
                    <td className="p-3 text-gray-300">
                      <ul className="list-disc list-inside">
                        {order.items.map(item => (
                          <li key={item.id} className="text-[11px]">
                            {item.book.title} ({formatPrice(item.price)})
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td className="p-3 font-bold text-gold text-sm">{formatPrice(order.total)}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        order.status === 'paid' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
                      }`}>
                        {order.status === 'paid' ? 'مدفوع ومؤكد ✓' : order.status}
                      </span>
                    </td>
                    <td className="p-3 text-gray-500">{formatDate(order.createdAt)}</td>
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

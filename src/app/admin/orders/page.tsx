import { prisma } from '@/lib/prisma'
import { formatPrice, formatDate } from '@/lib/utils'
import { CreditCard } from 'lucide-react'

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
<h1 className="text-2xl sm:text-3xl font-black text-ink mb-1">إدارة الطلبات والمبيعات <CreditCard className="inline w-6 h-6 align-[-3px]" strokeWidth={1.75} /></h1>
<p className="text-ink-muted text-xs">متابعة كافة عمليات الشراء وتأكيد الدفع وسجلات المشتريات</p>
</div>

      {orders.length === 0 ? (
        <div className="glass p-16 rounded-3xl border border-black/[0.06] text-center text-xs text-ink-muted">
<CreditCard className="w-4 h-4" strokeWidth={1.75} />
<h3 className="text-lg font-bold text-ink mb-2">لا توجد طلبات بعد</h3>
<p>عندما يشتري القراء كتبك المدفوعة، ستظهر تفاصيل عمليات الدفع والطلبات هنا.</p>
</div>
      ) : (
        <div className="glass rounded-2xl border border-black/[0.06] overflow-hidden">
<div className="overflow-x-auto">
<table className="w-full text-xs text-right">
<thead className="bg-black/[0.04] text-ink-muted border-b border-black/[0.06]">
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
                  <tr key={order.id} className="text-ink-muted hover:bg-black/[0.04]">
<td className="p-3 font-mono text-primary font-bold">{order.orderNumber}</td>
<td className="p-3">
<span className="text-ink font-semibold block">{order.user.name}</span>
<span className="text-[10px] text-ink-faint">{order.user.email}</span>
</td>
<td className="p-3 text-ink-muted">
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
<span className={`rounded-full px-2.5 py-1 font-semibold ${ order.status === 'paid' ? 'badge-success' : 'badge-warning' }`} style={{ fontSize: '12px' }}>
                        {order.status === 'paid' ? 'مدفوع ومؤكد ' : order.status}
                      </span>
</td>
<td className="p-3 text-ink-faint">{formatDate(order.createdAt)}</td>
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

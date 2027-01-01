import { prisma } from '@/lib/prisma'
import { formatDate } from '@/lib/utils'
import UserActions from './UserActions'
import { Users } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function AdminUsersPage() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      _count: {
        select: { orders: true, library: true },
      },
    },
  })

  return (
    <div className="space-y-6">
<div>
<h1 className="text-2xl sm:text-3xl font-black text-ink mb-1">إدارة المستخدمين <Users className="inline w-6 h-6 align-[-3px]" strokeWidth={1.75} /></h1>
<p className="text-ink-muted text-xs">عرض حسابات القراء، ومتابعة نشاطهم، وحظر أو تفعيل الحسابات</p>
</div>
<div className="glass rounded-2xl border border-black/[0.06] overflow-hidden">
<div className="overflow-x-auto">
<table className="w-full text-xs text-right">
<thead className="bg-black/[0.04] text-ink-muted border-b border-black/[0.06]">
<tr>
<th className="p-3">المستخدم</th>
<th className="p-3">البريد الإلكتروني</th>
<th className="p-3">الدور</th>
<th className="p-3">الحالة</th>
<th className="p-3">الطلبات / المكتبة</th>
<th className="p-3">تاريخ الانضمام</th>
<th className="p-3 text-center">إجراءات</th>
</tr>
</thead>
<tbody className="divide-y divide-white/5">
              {users.map(u => (
                <tr key={u.id} className="text-ink-muted hover:bg-black/[0.04]">
<td className="p-3 font-bold text-ink">{u.name}</td>
<td className="p-3 text-ink-muted font-mono">{u.email}</td>
<td className="p-3">
<span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      u.role === 'admin' ? 'bg-primary/20 text-primary border border-primary/40' : 'bg-black/[0.04] text-ink-muted'
                    }`}>
                      {u.role === 'admin' ? 'مدير' : 'مستخدم'}
                    </span>
</td>
<td className="p-3">
<span className="text-[11px] font-semibold" style={{ color: u.isActive ? 'var(--success)' : 'var(--danger)' }}>
                      {u.isActive ? '● نشط' : ' محظور'}
                    </span>
</td>
<td className="p-3 text-ink-muted">
                    {u._count.orders} طلبات | {u._count.library} كتاب
                  </td>
<td className="p-3 text-ink-faint">{formatDate(u.createdAt)}</td>
<td className="p-3 text-center">
<UserActions userId={u.id} isActive={u.isActive} role={u.role} />
</td>
</tr>
              ))}
            </tbody>
</table>
</div>
</div>
</div>
  )
}

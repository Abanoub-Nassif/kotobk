import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import React from 'react'
import { ArrowLeft, BarChart3, BookOpen, PlusCircle, LayoutGrid, Film, Users, ShoppingBag, Mail, Settings } from 'lucide-react'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)

  if (!session || (session.user as any)?.role !== 'admin') {
    redirect('/auth/login?callbackUrl=/admin')
  }

  const menuItems = [
    { href: '/admin', label: 'الإحصائيات العامة', icon: BarChart3 },
    { href: '/admin/books', label: 'إدارة الكتب', icon: BookOpen },
    { href: '/admin/books/new', label: 'إضافة كتاب جديد', icon: PlusCircle },
    { href: '/admin/categories', label: 'إدارة التصنيفات', icon: LayoutGrid },
    { href: '/admin/videos', label: 'إدارة الفيديوهات', icon: Film },
    { href: '/admin/users', label: 'إدارة المستخدمين', icon: Users },
    { href: '/admin/orders', label: 'إدارة الطلبات والمبيعات', icon: ShoppingBag },
    { href: '/admin/messages', label: 'رسائل اتصل بنا', icon: Mail },
    { href: '/admin/settings', label: 'إعدادات الموقع', icon: Settings },
  ]

  return (
    <div className="min-h-screen bg-dark flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-dark-50 border-b md:border-b-0 md:border-l border-primary/20 p-5 shrink-0">
<div className="flex items-center gap-3 mb-8">
<div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary-800 flex items-center justify-center text-ink font-bold text-lg shadow-purple">
            ك
          </div>
<div>
<h2 className="text-ink font-bold text-base">لوحة تحكم كتبك</h2>
<span className="text-xs text-primary">Admin Dashboard</span>
</div>
</div>
<nav className="space-y-1 mb-8">
          {menuItems.map(item => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-ink-muted hover:text-ink hover:bg-black/[0.04] transition-all text-xs font-semibold"
            >
<item.icon className="w-4 h-4" strokeWidth={1.75} />
<span>{item.label}</span>
</Link>
          ))}
        </nav>
<div className="pt-4 border-t border-black/[0.06]">
<Link
            href="/"
            className="flex items-center gap-2 px-3 py-2 text-xs text-ink-muted hover:text-primary transition-colors"
          >
<ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
<span>العودة للمتجر</span>
</Link>
</div>
</aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 sm:p-8 overflow-y-auto">
        {children}
      </main>
</div>
  )
}

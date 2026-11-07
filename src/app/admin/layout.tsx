import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import React from 'react'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)

  if (!session || (session.user as any)?.role !== 'admin') {
    redirect('/auth/login?callbackUrl=/admin')
  }

  const menuItems = [
    { href: '/admin', label: 'الإحصائيات العامة', icon: '📊' },
    { href: '/admin/books', label: 'إدارة الكتب', icon: '📚' },
    { href: '/admin/books/new', label: 'إضافة كتاب جديد', icon: '➕' },
    { href: '/admin/categories', label: 'إدارة التصنيفات', icon: '📂' },
    { href: '/admin/videos', label: 'إدارة الفيديوهات', icon: '🎬' },
    { href: '/admin/users', label: 'إدارة المستخدمين', icon: '👥' },
    { href: '/admin/orders', label: 'إدارة الطلبات والمبيعات', icon: '💳' },
    { href: '/admin/messages', label: 'رسائل اتصل بنا', icon: '📬' },
    { href: '/admin/settings', label: 'إعدادات الموقع', icon: '⚙️' },
  ]

  return (
    <div className="min-h-screen bg-dark flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-dark-50 border-b md:border-b-0 md:border-l border-primary/20 p-5 shrink-0">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary-800 flex items-center justify-center text-white font-bold text-lg shadow-purple">
            ك
          </div>
          <div>
            <h2 className="text-white font-bold text-base">لوحة تحكم كتبك</h2>
            <span className="text-xs text-primary-400">Admin Dashboard</span>
          </div>
        </div>

        <nav className="space-y-1 mb-8">
          {menuItems.map(item => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-all text-xs font-semibold"
            >
              <span className="text-base">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="pt-4 border-t border-white/5">
          <Link
            href="/"
            className="flex items-center gap-2 px-3 py-2 text-xs text-gray-400 hover:text-primary-300 transition-colors"
          >
            <span>←</span>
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

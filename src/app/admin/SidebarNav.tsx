'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowLeft, BarChart3, BookOpen, PlusCircle, LayoutGrid, Film, Users, ShoppingBag, Mail, Settings } from 'lucide-react'

const GROUPS = [
  { title: 'نظرة عامة', items: [{ href: '/admin', label: 'لوحة التحكم', icon: BarChart3 }] },
  {
    title: 'المحتوى',
    items: [
      { href: '/admin/books', label: 'الكتب', icon: BookOpen },
      { href: '/admin/books/new', label: 'إضافة كتاب', icon: PlusCircle },
      { href: '/admin/categories', label: 'التصنيفات', icon: LayoutGrid },
      { href: '/admin/videos', label: 'الفيديوهات', icon: Film },
    ],
  },
  {
    title: 'المتجر',
    items: [
      { href: '/admin/orders', label: 'الطلبات', icon: ShoppingBag },
      { href: '/admin/users', label: 'المستخدمين', icon: Users },
      { href: '/admin/messages', label: 'الرسائل', icon: Mail },
    ],
  },
  { title: 'النظام', items: [{ href: '/admin/settings', label: 'الإعدادات', icon: Settings }] },
]

export default function SidebarNav() {
  const pathname = usePathname()

  return (
    <>
      {GROUPS.map(group => (
        <div key={group.title} className="mb-6">
          <p className="mb-2 px-3 font-semibold uppercase tracking-wide text-ink2" style={{ fontSize: '12px' }}>
            {group.title}
          </p>
          <nav className="space-y-1">
            {group.items.map(item => {
              const active = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex h-10 items-center gap-3 rounded-[10px] px-3 transition-colors hover:bg-[#F5F7FA]"
                  style={{
                    fontSize: '14px',
                    fontWeight: 500,
                    background: active ? 'var(--accent-soft)' : undefined,
                    color: active ? 'var(--accent-strong)' : 'var(--text-secondary)',
                    borderRight: active ? '3px solid var(--accent)' : '3px solid transparent',
                  }}
                >
                  <item.icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </nav>
        </div>
      ))}

      <div className="border-t pt-4" style={{ borderColor: 'var(--border)' }}>
        <Link href="/" className="flex items-center gap-2 px-3 py-2 text-ink2 transition-colors hover:text-primary" style={{ fontSize: '14px' }}>
          <ArrowLeft className="h-[18px] w-[18px]" strokeWidth={1.75} />
          <span>العودة للمتجر</span>
        </Link>
      </div>
    </>
  )
}

'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { Menu, X } from 'lucide-react'
import SidebarNav from './SidebarNav'

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <img src="/icon.png" alt="كتبك" width={40} height={40} className="h-10 w-10 rounded-[10px]" />
      <span className="font-bold text-ink" style={{ fontSize: '15px' }}>كتبك</span>
    </div>
  )
}

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  // اقفل الدرج لما المسار يتغيّر
  useEffect(() => { setOpen(false) }, [pathname])

  // امنع تمرير الصفحة اللي ورا الدرج
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  return (
    <div className="min-h-screen bg-[#F5F5F7]">
      {/* شريط الموبايل */}
      <div
        className="sticky top-0 z-40 flex h-14 items-center justify-between border-b bg-white px-4 md:hidden"
        style={{ borderColor: 'var(--border)' }}
      >
        <Brand />
        <button
          onClick={() => setOpen(true)}
          aria-label="فتح القائمة"
          aria-expanded={open}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border text-ink"
          style={{ borderColor: 'var(--border)' }}
        >
          <Menu className="h-5 w-5" strokeWidth={1.75} />
        </button>
      </div>

      <div className="flex">
        {/* سايدبار الديسكتوب */}
        <aside
          className="hidden w-[260px] shrink-0 border-l bg-white p-5 md:sticky md:top-0 md:block md:h-screen md:overflow-y-auto"
          style={{ borderColor: 'var(--border)' }}
        >
          <div className="mb-8"><Brand /></div>
          <SidebarNav />
        </aside>

        {/* درج الموبايل */}
        {open && (
          <>
            <div
              className="fixed inset-0 z-40 bg-[rgba(9,18,30,0.28)] md:hidden"
              onClick={() => setOpen(false)}
              aria-hidden="true"
            />
            <aside
              className="fixed inset-y-0 right-0 z-50 w-[280px] overflow-y-auto bg-white p-5 shadow-xl md:hidden"
              role="dialog"
              aria-modal="true"
              aria-label="قائمة اللوحة"
            >
              <div className="mb-6 flex items-center justify-between">
                <Brand />
                <button
                  onClick={() => setOpen(false)}
                  aria-label="إغلاق القائمة"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border text-ink"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <X className="h-5 w-5" strokeWidth={1.75} />
                </button>
              </div>
              <SidebarNav />
            </aside>
          </>
        )}

        <main className="admin-shell flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-[1200px]">{children}</div>
        </main>
      </div>
    </div>
  )
}

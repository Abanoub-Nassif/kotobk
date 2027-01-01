import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import React from 'react'
import SidebarNav from './SidebarNav'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)

  if (!session || (session.user as any)?.role !== 'admin') {
    redirect('/auth/login?callbackUrl=/admin')
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F5F7] md:flex-row">
      {/* Sidebar */}
      <aside className="w-full shrink-0 border-b bg-white p-5 md:sticky md:top-0 md:h-screen md:w-[260px] md:border-b-0 md:border-l" style={{ borderColor: 'var(--border)' }}>
        <div className="mb-8 flex items-center gap-3">
          <img src="/icon.png" alt="كتبك" width={40} height={40} className="h-10 w-10 rounded-[10px]" />
          <span className="font-bold text-ink" style={{ fontSize: '15px' }}>كتبك</span>
        </div>

        <SidebarNav />

      </aside>

      {/* Main Content Area */}
      <main className="admin-shell flex-1 overflow-y-auto p-6 lg:p-8">
        <div className="mx-auto max-w-[1200px]">
          {children}
        </div>
      </main>
    </div>
  )
}

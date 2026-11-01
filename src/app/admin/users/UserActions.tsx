'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

export default function UserActions({ userId, isActive, role }: { userId: string; isActive: boolean; role: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const handleToggleActive = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, isActive: !isActive }),
      })
      if (res.ok) {
        toast.success(isActive ? 'تم حظر المستخدم' : 'تم تفعيل الحساب')
        router.refresh()
      } else {
        toast.error('فشلت العملية')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleToggleAdmin = async () => {
    if (!confirm(role === 'admin' ? 'تنزيل صلاحية هذا المدير لمستخدم عادي؟' : 'ترقية هذا المستخدم لمدير؟')) return
    setLoading(true)
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, role: role === 'admin' ? 'user' : 'admin' }),
      })
      if (res.ok) {
        toast.success('تم تعديل الصلاحية بنجاح')
        router.refresh()
      } else {
        toast.error('فشلت العملية')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex items-center justify-center gap-1.5">
      <button
        onClick={handleToggleActive}
        disabled={loading}
        className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors ${
          isActive ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20' : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
        }`}
      >
        {isActive ? 'حظر الحساب' : 'إلغاء الحظر'}
      </button>

      <button
        onClick={handleToggleAdmin}
        disabled={loading}
        className="px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-gray-300 text-[10px]"
        title="تغيير الصلاحية"
      >
        {role === 'admin' ? 'نزع الإدارة' : 'ترقية لمدير'}
      </button>
    </div>
  )
}

'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

export default function UserActions({ userId, isActive, role }: { userId: string; isActive: boolean; role: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const [newPassword, setNewPassword] = useState('')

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

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newPassword || newPassword.length < 6) {
      toast.error('كلمة المرور يجب أن تكون 6 أحرف على الأقل')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/admin/users/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, newPassword }),
      })
      const data = await res.json()
      if (data.success) {
        toast.success(data.data?.message || 'تم تعيين كلمة المرور بنجاح')
        setShowPasswordModal(false)
        setNewPassword('')
      } else {
        toast.error(data.error || 'فشل تغيير كلمة المرور')
      }
    } catch {
      toast.error('حدث خطأ بالاتصال')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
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

        <button
          onClick={() => setShowPasswordModal(true)}
          disabled={loading}
          className="px-2 py-1 rounded bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/30"
          title="تعيين كلمة سر جديدة للحساب"
        >
          🔑 تعيين باسورد
        </button>
      </div>

      {showPasswordModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-[#120f24] border border-white/10 rounded-2xl p-6 w-full max-w-sm shadow-2xl space-y-4 text-right">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-bold text-white text-sm">تعيين كلمة مرور جديدة 🔑</h3>
              <button
                onClick={() => setShowPasswordModal(false)}
                className="text-gray-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label className="block text-xs text-gray-300 mb-1">اكتب كلمة المرور الجديدة:</label>
                <input
                  type="text"
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  placeholder="مثال: UserPass@2026"
                  className="input-dark text-xs w-full font-mono"
                  required
                  minLength={6}
                />
                <p className="text-[10px] text-gray-400 mt-1">
                  يمكنك وضع أي كلمة سر للمستخدم وإعطائها له لتسجيل الدخول بها فوراً.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPasswordModal(false)}
                  className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 text-xs"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary text-xs px-4 py-1.5 rounded-xl font-bold shadow-purple"
                >
                  {loading ? 'جاري الحفظ...' : 'تأكيد التغيير'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}

'use client'

import React, { useState } from 'react'
import { useSession } from 'next-auth/react'
import MainLayout from '@/components/layout/MainLayout'
import Link from 'next/link'
import toast from 'react-hot-toast'

export default function ProfilePage() {
  const { data: session, update } = useSession()
  const [name, setName] = useState(session?.user?.name || '')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [loadingPassword, setLoadingPassword] = useState(false)

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: (session?.user as any)?.id, name }),
      })
      if (res.ok) {
        toast.success('تم تحديث البيانات بنجاح')
        update()
      } else {
        toast.error('حدث خطأ أثناء التحديث')
      }
    } catch {
      toast.error('فشل التحديث')
    } finally {
      setLoading(false)
    }
  }

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentPassword || !newPassword) {
      toast.error('يرجى ملء كافة حقول كلمة المرور')
      return
    }

    if (newPassword !== confirmPassword) {
      toast.error('كلمتا المرور الجديدتان غير متطابقتين')
      return
    }

    if (newPassword.length < 6) {
      toast.error('كلمة المرور يجب ألا تقل عن 6 أحرف')
      return
    }

    setLoadingPassword(true)
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      })

      const data = await res.json()
      if (data.success) {
        toast.success(data.data?.message || 'تم تغيير كلمة المرور بنجاح!')
        setCurrentPassword('')
        setNewPassword('')
        setConfirmPassword('')
      } else {
        toast.error(data.error || 'فشل تغيير كلمة المرور')
      }
    } catch {
      toast.error('حدث خطأ أثناء الاتصال بالخادم')
    } finally {
      setLoadingPassword(false)
    }
  }

  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        <div className="mb-8">
          <h1 className="text-3xl font-black text-white mb-2">الملف الشخصي 👤</h1>
          <p className="text-gray-400 text-sm">إدارة حسابك ومعلوماتك وكلمة المرور</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Quick links card */}
          <div className="glass p-6 rounded-2xl border border-white/5 space-y-3 h-fit">
            <div className="flex items-center gap-3 pb-4 border-b border-white/5">
              <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center font-bold text-lg text-primary-300">
                {session?.user?.name?.charAt(0) || 'U'}
              </div>
              <div>
                <h3 className="font-bold text-white text-sm">{session?.user?.name}</h3>
                <p className="text-gray-400 text-xs">{session?.user?.email}</p>
              </div>
            </div>

            <Link href="/library" className="block p-3 rounded-xl hover:bg-white/5 text-gray-300 text-xs font-semibold transition-colors">
              📖 مكتبتي وقراءاتي
            </Link>
            <Link href="/cart" className="block p-3 rounded-xl hover:bg-white/5 text-gray-300 text-xs font-semibold transition-colors">
              🛒 سلة المشتريات
            </Link>
            <Link href="/contact" className="block p-3 rounded-xl hover:bg-white/5 text-gray-300 text-xs font-semibold transition-colors">
              ✉️ رسائلي وتذاكر الدعم
            </Link>
            {(session?.user as any)?.role === 'admin' && (
              <Link href="/admin" className="block p-3 rounded-xl bg-primary/10 text-primary-300 text-xs font-bold border border-primary/20 hover:bg-primary/20 transition-all">
                ⚙️ لوحة تحكم المدير
              </Link>
            )}
          </div>

          {/* Forms Area */}
          <div className="md:col-span-2 space-y-6">
            {/* Edit info */}
            <div className="glass p-6 sm:p-8 rounded-2xl border border-white/5">
              <h2 className="text-base font-bold text-white mb-4">تعديل البيانات الأساسية</h2>
              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">الاسم الكامل</label>
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="input-dark text-sm w-full"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">البريد الإلكتروني</label>
                  <input
                    type="email"
                    value={session?.user?.email || ''}
                    disabled
                    className="input-dark text-sm w-full opacity-60 cursor-not-allowed"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary text-xs px-6 py-2.5 rounded-xl font-bold shadow-purple disabled:opacity-50"
                >
                  {loading ? 'جاري الحفظ...' : 'حفظ تعديلات الاسم'}
                </button>
              </form>
            </div>

            {/* Change Password */}
            <div className="glass p-6 sm:p-8 rounded-2xl border border-white/5">
              <h2 className="text-base font-bold text-white mb-4">تغيير كلمة المرور</h2>
              <form onSubmit={handleChangePassword} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">كلمة المرور الحالية</label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={e => setCurrentPassword(e.target.value)}
                    className="input-dark text-sm w-full"
                    placeholder="••••••••"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-300 mb-1.5">كلمة المرور الجديدة</label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={e => setNewPassword(e.target.value)}
                      className="input-dark text-sm w-full"
                      placeholder="••••••••"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-300 mb-1.5">تأكيد كلمة المرور الجديدة</label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      className="input-dark text-sm w-full"
                      placeholder="••••••••"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loadingPassword}
                  className="btn-secondary text-xs px-6 py-2.5 rounded-xl font-bold disabled:opacity-50"
                >
                  {loadingPassword ? 'جاري التحديث...' : 'تحديث كلمة المرور'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  )
}

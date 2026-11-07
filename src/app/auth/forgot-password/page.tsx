'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

export default function ForgotPasswordPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!email || !newPassword) {
      toast.error('يرجى ملء جميع الحقول')
      return
    }

    if (newPassword !== confirmPassword) {
      toast.error('كلمتا المرور غير متطابقتين')
      return
    }

    if (newPassword.length < 6) {
      toast.error('كلمة المرور يجب ألا تقل عن 6 أحرف')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, newPassword }),
      })

      const data = await res.json()
      if (data.success) {
        toast.success(data.data?.message || 'تم تحديث كلمة المرور بنجاح!')
        router.push('/auth/login')
      } else {
        toast.error(data.error || 'فشلت عملية استعادة كلمة المرور')
      }
    } catch {
      toast.error('حدث خطأ في الاتصال بالسيرفر')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-dark py-12">
      <div className="w-full max-w-md glass-dark p-8 sm:p-10 rounded-3xl border border-primary/30 shadow-purple-lg">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-primary-800 flex items-center justify-center shadow-purple">
              <span className="text-white font-black text-2xl">ك</span>
            </div>
          </Link>
          <h1 className="text-2xl font-black text-white">استعادة كلمة المرور 🔐</h1>
          <p className="text-gray-400 text-xs mt-1">أدخل بريدك الإلكتروني لتعيين كلمة مرور جديدة لحسابك</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">البريد الإلكتروني المسجل</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="example@kotobk.com"
              required
              className="input-dark text-sm w-full"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">كلمة المرور الجديدة</label>
            <input
              type="password"
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={6}
              className="input-dark text-sm w-full"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">تأكيد كلمة المرور الجديدة</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={6}
              className="input-dark text-sm w-full"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-3.5 rounded-xl font-bold text-sm mt-2 disabled:opacity-50 shadow-purple"
          >
            {loading ? 'جاري التحديث...' : 'تعيين كلمة المرور الجديدة'}
          </button>
        </form>

        <div className="text-center mt-6 pt-6 border-t border-white/5 text-xs text-gray-400 flex items-center justify-between">
          <Link href="/auth/login" className="text-primary-300 hover:underline">
            ← العودة لتسجيل الدخول
          </Link>
          <Link href="/contact" className="text-gray-400 hover:text-white">
            بحاجة لمساعدة؟
          </Link>
        </div>
      </div>
    </div>
  )
}

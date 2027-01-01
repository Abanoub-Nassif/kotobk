'use client'

import React, { Suspense, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import toast from 'react-hot-toast'
import { Eye, EyeOff, ArrowRight } from 'lucide-react'

function ResetForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get('token') || ''

  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!token) {
      toast.error('الرابط غير صالح')
      return
    }
    if (password.length < 8) {
      toast.error('كلمة المرور لازم تكون ٨ أحرف على الأقل')
      return
    }
    if (password !== confirm) {
      toast.error('كلمتا المرور غير متطابقتين')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      })
      const data = await res.json()
      if (data.success) {
        toast.success(data.data?.message || 'تم تعيين كلمة المرور')
        router.push('/auth/login')
      } else {
        toast.error(data.error || 'الرابط غير صالح أو انتهت صلاحيته')
      }
    } catch {
      toast.error('حدث خطأ في الاتصال بالسيرفر')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F5F7] p-4 py-12">
      <div
        className="w-full max-w-[420px] rounded-xl border bg-white p-8 sm:p-10"
        style={{ borderColor: 'var(--border)', boxShadow: 'var(--shadow-lg)' }}
      >
        <div className="mb-8 text-center">
          <Link href="/" className="mb-4 inline-flex items-center gap-2">
            <img src="/icon.png" alt="كتبك" width={40} height={40} className="h-10 w-10 rounded-[10px]" />
            <span className="text-lg font-bold text-ink">كتبك</span>
          </Link>
          <h1 className="font-bold text-ink" style={{ fontSize: '24px', lineHeight: 1.3 }}>
            تعيين كلمة المرور الجديدة
          </h1>
          <p className="mt-2 text-ink2" style={{ fontSize: '14px', lineHeight: 1.7 }}>
            اكتب كلمة المرور الجديدة مرتين.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block font-semibold text-ink2" style={{ fontSize: '13px' }}>
              كلمة المرور الجديدة
            </label>
            <div className="relative">
              <input
                type={show ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="input-dark w-full pl-11"
                style={{ height: '52px', borderRadius: '12px', fontSize: '15px' }}
              />
              <button
                type="button"
                onClick={() => setShow(v => !v)}
                aria-label={show ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                className="absolute inset-y-0 left-0 flex w-11 items-center justify-center text-ink2"
              >
                {show ? <EyeOff className="h-5 w-5" strokeWidth={1.75} /> : <Eye className="h-5 w-5" strokeWidth={1.75} />}
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block font-semibold text-ink2" style={{ fontSize: '13px' }}>
              تأكيد كلمة المرور
            </label>
            <input
              type={show ? 'text' : 'password'}
              value={confirm}
              onChange={e => setConfirm(e.target.value)}
              placeholder="••••••••"
              required
              className="input-dark w-full"
              style={{ height: '52px', borderRadius: '12px', fontSize: '15px' }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full"
            style={{ height: '52px', fontSize: '15px' }}
          >
            {loading ? 'جاري الحفظ…' : 'تعيين كلمة المرور الجديدة'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link href="/auth/login" className="inline-flex items-center gap-1.5 text-ink2 hover:text-primary" style={{ fontSize: '14px' }}>
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
            رجوع لتسجيل الدخول
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetForm />
    </Suspense>
  )
}

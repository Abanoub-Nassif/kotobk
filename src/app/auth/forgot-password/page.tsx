'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { ArrowRight, Mail } from 'lucide-react'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) {
      toast.error('اكتب إيميلك الأول')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      const data = await res.json()
      if (data.success) {
        setSent(true)
      } else {
        toast.error(data.error || 'حدث خطأ، جرب تاني')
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
            تعيين كلمة مرور جديدة
          </h1>
          <p className="mt-2 text-ink2" style={{ fontSize: '14px', lineHeight: 1.7 }}>
            اكتب الإيميل المسجل عندنا، وهنبعتلك رابط لتعيين كلمة مرور جديدة.
          </p>
        </div>

        {sent ? (
          <div className="rounded-lg p-5 text-center" style={{ background: 'var(--accent-soft)' }}>
            <Mail className="mx-auto mb-3 h-6 w-6" style={{ color: 'var(--accent-strong)' }} strokeWidth={1.6} />
            <p className="font-semibold text-ink" style={{ fontSize: '15px' }}>شوف إيميلك</p>
            <p className="mt-1 text-ink2" style={{ fontSize: '13px', lineHeight: 1.7 }}>
              لو الإيميل ده مسجل عندنا، هيوصلك رابط لتعيين كلمة مرور جديدة خلال دقايق. الرابط صالح لمدة ساعة.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block font-semibold text-ink2" style={{ fontSize: '13px' }}>
                البريد الإلكتروني
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="example@kotobk.com"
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
              {loading ? 'جاري الإرسال…' : 'أرسل رابط لتعيين كلمة مرور جديدة'}
            </button>
          </form>
        )}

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

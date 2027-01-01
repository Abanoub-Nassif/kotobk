'use client'

import React, { useState, Suspense } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { Eye, EyeOff } from 'lucide-react'

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const rawCallback = searchParams.get('callbackUrl') || '/'
  // مسارات داخلية بس — يمنع open redirect لأي دومين خارجي
  const callbackUrl = rawCallback.startsWith('/') && !rawCallback.startsWith('//') ? rawCallback : '/'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) {
      toast.error('يرجى إدخال البريد الإلكتروني وكلمة المرور')
      return
    }

    setLoading(true)
    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      })

      if (result?.error) {
        toast.error(result.error)
      } else {
        toast.success('تم تسجيل الدخول بنجاح! أهلاً بك في كتبك')
        router.push(callbackUrl)
        router.refresh()
      }
    } catch {
      toast.error('حدث خطأ أثناء تسجيل الدخول')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-[420px] rounded-xl border bg-white p-8 sm:p-10" style={{ borderColor: 'var(--border)', boxShadow: 'var(--shadow-lg)' }}>
      <div className="text-center mb-8">
        <Link href="/" className="inline-flex items-center gap-2 mb-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-primary-800 flex items-center justify-center shadow-purple">
            <span className="text-ink font-black text-2xl">ك</span>
          </div>
        </Link>
        <h1 className="text-2xl font-black text-ink">تسجيل الدخول إلى كتبك</h1>
        <p className="text-ink-muted text-xs mt-1">مرحباً بك مجدداً، أدخل بياناتك للمتابعة</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-ink-muted mb-1.5">البريد الإلكتروني</label>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="example@kotobk.com"
            required
            className="input-dark w-full" style={{ height: '52px', borderRadius: '12px', fontSize: '15px' }}
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-ink-muted">كلمة المرور</label>
            <Link href="/auth/forgot-password" className="text-[11px] text-primary hover:underline">
              نسيت كلمة المرور؟
            </Link>
          </div>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="input-dark w-full pl-11" style={{ height: '52px', borderRadius: '12px', fontSize: '15px' }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(v => !v)}
              aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
              className="absolute inset-y-0 left-0 flex w-11 items-center justify-center text-ink2"
            >
              {showPassword ? <EyeOff className="h-5 w-5" strokeWidth={1.75} /> : <Eye className="h-5 w-5" strokeWidth={1.75} />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full py-3.5 rounded-xl font-bold text-sm mt-2 disabled:opacity-50 shadow-purple"
        >
          {loading ? 'جاري التحقق...' : 'تسجيل الدخول'}
        </button>
      </form>

      <div className="text-center mt-6 pt-6 border-t border-black/[0.06] text-xs text-ink-muted">
        ليس لديك حساب بعد؟{' '}
        <Link href={`/auth/register?callbackUrl=${encodeURIComponent(callbackUrl)}`} className="text-primary font-bold hover:underline">
          إنشاء حساب جديد
        </Link>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-hero">
      <Suspense fallback={<div className="text-ink text-sm">جاري التحميل...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  )
}

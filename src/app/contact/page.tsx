'use client'

import React, { useState, useEffect } from 'react'
import MainLayout from '@/components/layout/MainLayout'
import { useSession } from 'next-auth/react'
import { formatDate } from '@/lib/utils'
import Link from 'next/link'
import toast from 'react-hot-toast'

interface UserMessage {
  id: string
  subject: string
  message: string
  reply: string | null
  repliedAt: string | null
  createdAt: string
}

export default function ContactPage() {
  const { data: session } = useSession()

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  })
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [myMessages, setMyMessages] = useState<UserMessage[]>([])
  const [loadingMessages, setLoadingMessages] = useState(false)

  // Autofill user email and name if logged in
  useEffect(() => {
    if (session?.user) {
      setFormData((prev) => ({
        ...prev,
        name: prev.name || session.user?.name || '',
        email: prev.email || session.user?.email || '',
      }))
      fetchMyMessages()
    }
  }, [session])

  const fetchMyMessages = async () => {
    setLoadingMessages(true)
    try {
      const res = await fetch('/api/contact')
      const data = await res.json()
      if (data.success && data.data?.messages) {
        setMyMessages(data.data.messages)
      }
    } catch {
      // ignore
    } finally {
      setLoadingMessages(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      const data = await res.json()

      if (data.success) {
        setSubmitted(true)
        toast.success(data.data?.message || 'تم إرسال رسالتك بنجاح!')
        setFormData((prev) => ({ ...prev, subject: '', message: '' }))
        if (session) {
          fetchMyMessages()
        }
      } else {
        toast.error(data.error || 'حدث خطأ أثناء الإرسال')
      }
    } catch {
      toast.error('تعذر الاتصال بالسيرفر، يرجى المحاولة لاحقاً')
    } finally {
      setLoading(false)
    }
  }

  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14">
        <div className="text-center mb-10">
          <span className="text-4xl mb-2 inline-block">✉️</span>
          <h1 className="text-3xl sm:text-4xl font-black text-white mb-2">اتصل بنا ومتابعة الردود</h1>
          <p className="text-gray-400 text-xs">يسعدنا تلقي استفساراتك واقتراحاتك، وسيقوم فريق الدعم بالرد عليك هنا على الموقع</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Contact Form */}
          <div className={`${session ? 'lg:col-span-7' : 'lg:col-span-12 max-w-2xl mx-auto w-full'} glass p-8 rounded-3xl border border-white/5`}>
            {submitted ? (
              <div className="text-center py-8">
                <span className="text-5xl mb-3 block">✅</span>
                <h3 className="text-lg font-bold text-white mb-2">شكراً لتواصلك معنا!</h3>
                <p className="text-gray-400 text-xs mb-6">
                  تم استلام رسالتك وحفظها، وستظهر لك هنا بمجرد رد إدارة الموقع عليها.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="btn-primary text-xs px-6 py-2.5 rounded-xl font-bold"
                >
                  إرسال رسالة أخرى
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h2 className="text-sm font-bold text-white mb-3">أرسل استفسارك:</h2>
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">الاسم</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="input-dark text-sm w-full"
                    placeholder="اسمك الكريم"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">البريد الإلكتروني</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="input-dark text-sm w-full"
                    placeholder="email@example.com"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">الموضوع</label>
                  <input
                    type="text"
                    required
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className="input-dark text-sm w-full"
                    placeholder="موضوع الرسالة"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">الرسالة</label>
                  <textarea
                    rows={4}
                    required
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="input-dark text-sm w-full"
                    placeholder="اكتب تفاصيل رسالتك هنا..."
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full py-3.5 rounded-xl font-bold text-xs shadow-purple disabled:opacity-50"
                >
                  {loading ? 'جاري الإرسال...' : 'إرسال الرسالة'}
                </button>
              </form>
            )}
          </div>

          {/* User's Sent Messages & Admin Replies Section */}
          {session ? (
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-white/5">
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <span>📬</span>
                  <span>رسائلي وردود الإدارة</span>
                </h2>
                <button
                  onClick={fetchMyMessages}
                  className="text-[11px] text-primary-300 hover:underline"
                >
                  تحديث
                </button>
              </div>

              {loadingMessages ? (
                <div className="text-center py-8 text-xs text-gray-500 animate-pulse">
                  جاري جلب رسائلك...
                </div>
              ) : myMessages.length === 0 ? (
                <div className="glass p-6 rounded-2xl border border-white/5 text-center text-xs text-gray-400">
                  <span className="text-3xl mb-2 block">📭</span>
                  لم تقم بإرسال أي رسائل تواصل بعد.
                </div>
              ) : (
                <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                  {myMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className="glass p-4 rounded-2xl border border-white/5 space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-white text-xs line-clamp-1">{msg.subject}</h4>
                        <span className="text-[10px] text-gray-500">{formatDate(msg.createdAt)}</span>
                      </div>

                      <p className="text-gray-300 text-xs bg-dark-50/50 p-2.5 rounded-xl leading-relaxed">
                        {msg.message}
                      </p>

                      {/* Admin Reply Card */}
                      {msg.reply ? (
                        <div className="p-3 bg-emerald-950/30 border border-emerald-500/40 rounded-xl space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-1">
                              <span>👑</span> رد إدارة كتبك:
                            </span>
                            {msg.repliedAt && (
                              <span className="text-[9px] text-gray-400">
                                {formatDate(msg.repliedAt)}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-emerald-100 whitespace-pre-wrap leading-relaxed">
                            {msg.reply}
                          </p>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-[11px] text-amber-400/90 pt-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
                          <span>قيد المراجعة من الإدارة...</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="lg:col-span-12 text-center text-xs text-gray-400 mt-4">
              <span>هل لديك حساب بالفعل؟ </span>
              <Link href="/auth/login?callbackUrl=/contact" className="text-primary-300 font-bold hover:underline">
                سجل الدخول لمتابعة رسائلك وردود الإدارة عليها
              </Link>
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  )
}

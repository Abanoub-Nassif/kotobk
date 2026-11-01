'use client'

import React, { useState } from 'react'
import MainLayout from '@/components/layout/MainLayout'
import toast from 'react-hot-toast'

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    toast.success('تم إرسال رسالتك بنجاح! سنرد عليك في أقرب وقت.')
  }

  return (
    <MainLayout>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
        <div className="text-center mb-10">
          <span className="text-4xl mb-2 inline-block">✉️</span>
          <h1 className="text-3xl sm:text-4xl font-black text-white mb-2">اتصل بنا</h1>
          <p className="text-gray-400 text-xs">يسعدنا تلقي استفساراتك واقتراحاتك على مدار الساعة</p>
        </div>

        <div className="glass p-8 rounded-3xl border border-white/5">
          {submitted ? (
            <div className="text-center py-8">
              <span className="text-5xl mb-3 block">✅</span>
              <h3 className="text-lg font-bold text-white mb-2">شكراً لتواصلك معنا!</h3>
              <p className="text-gray-400 text-xs">تم استلام رسالتك وسيقوم فريق الدعم بالرد على بريدك الإلكتروني.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1.5">الاسم</label>
                <input type="text" required className="input-dark text-sm w-full" placeholder="اسمك الكريم" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1.5">البريد الإلكتروني</label>
                <input type="email" required className="input-dark text-sm w-full" placeholder="email@example.com" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1.5">الموضوع</label>
                <input type="text" required className="input-dark text-sm w-full" placeholder="موضوع الرسالة" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1.5">الرسالة</label>
                <textarea rows={4} required className="input-dark text-sm w-full" placeholder="اكتب تفاصيل رسالتك هنا..." />
              </div>

              <button type="submit" className="btn-primary w-full py-3.5 rounded-xl font-bold text-xs shadow-purple">
                إرسال الرسالة
              </button>
            </form>
          )}
        </div>
      </div>
    </MainLayout>
  )
}

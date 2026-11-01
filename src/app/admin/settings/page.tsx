'use client'

import React, { useState } from 'react'
import toast from 'react-hot-toast'

export default function AdminSettingsPage() {
  const [siteName, setSiteName] = useState('كتبك | KOTOBK')
  const [contactEmail, setContactEmail] = useState('contact@kotobk.com')
  const [currency, setCurrency] = useState('EGP')
  const [allowGuestBrowse, setAllowGuestBrowse] = useState(true)
  const [saving, setSaving] = useState(false)

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setTimeout(() => {
      setSaving(false)
      toast.success('تم حفظ إعدادات الموقع بنجاح!')
    }, 600)
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-white mb-1">إعدادات الموقع ⚙️</h1>
        <p className="text-gray-400 text-xs">تخصيص الهوية، بيانات الاتصال، وإعدادات المتجر والدفع</p>
      </div>

      <form onSubmit={handleSave} className="glass p-6 sm:p-8 rounded-3xl border border-white/5 space-y-6">
        <div>
          <h2 className="text-sm font-bold text-white mb-4">الهوية والبيانات الأساسية</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">اسم الموقع</label>
              <input
                type="text"
                value={siteName}
                onChange={e => setSiteName(e.target.value)}
                className="input-dark text-xs w-full"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">بريد التواصل والدعم</label>
              <input
                type="email"
                value={contactEmail}
                onChange={e => setContactEmail(e.target.value)}
                className="input-dark text-xs w-full"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">العملة الافتراضية للمتجر</label>
              <select
                value={currency}
                onChange={e => setCurrency(e.target.value)}
                className="input-dark text-xs w-full bg-dark-50"
              >
                <option value="EGP">الجنيه المصري (EGP)</option>
                <option value="USD">الدولار الأمريكي (USD)</option>
                <option value="SAR">الريال السعودي (SAR)</option>
                <option value="AED">الدرهم الإماراتي (AED)</option>
              </select>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-white/5">
          <h2 className="text-sm font-bold text-white mb-4">إعدادات القراءة والتحميل</h2>
          <div className="space-y-3">
            <label className="flex items-center gap-2 text-xs text-gray-300 cursor-pointer">
              <input
                type="checkbox"
                checked={allowGuestBrowse}
                onChange={e => setAllowGuestBrowse(e.target.checked)}
                className="rounded text-primary focus:ring-0"
              />
              <span>السماح للزوار غير المسجلين بتصفح واجهة المتجر والكتب</span>
            </label>
          </div>
        </div>

        <div className="pt-4 border-t border-white/5 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="btn-primary text-xs px-8 py-3 rounded-xl font-bold shadow-purple"
          >
            {saving ? 'جاري الحفظ...' : 'حفظ الإعدادات'}
          </button>
        </div>
      </form>
    </div>
  )
}

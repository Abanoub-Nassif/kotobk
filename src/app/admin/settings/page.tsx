'use client'

import React, { useState, useEffect } from 'react'
import toast from 'react-hot-toast'

export default function AdminSettingsPage() {
  const [siteName, setSiteName] = useState('كتبك | KOTOBK')
  const [contactEmail, setContactEmail] = useState('contact@kotobk.com')
  const [currency, setCurrency] = useState('EGP')
  const [allowGuestBrowse, setAllowGuestBrowse] = useState(true)
  const [requireLoginToRead, setRequireLoginToRead] = useState(false)
  const [facebookUrl, setFacebookUrl] = useState('')
  const [twitterUrl, setTwitterUrl] = useState('')
  const [instagramUrl, setInstagramUrl] = useState('')
  const [youtubeUrl, setYoutubeUrl] = useState('')
  
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // Load existing settings from DB on mount
  useEffect(() => {
    async function loadSettings() {
      try {
        const res = await fetch('/api/admin/settings')
        const data = await res.json()
        if (data.success && data.data?.settings) {
          const s = data.data.settings
          if (s.siteName) setSiteName(s.siteName)
          if (s.contactEmail) setContactEmail(s.contactEmail)
          if (s.currency) setCurrency(s.currency)
          if (s.allowGuestBrowse !== undefined) setAllowGuestBrowse(s.allowGuestBrowse === 'true')
          if (s.requireLoginToRead !== undefined) setRequireLoginToRead(s.requireLoginToRead === 'true')
          if (s.facebookUrl) setFacebookUrl(s.facebookUrl)
          if (s.twitterUrl) setTwitterUrl(s.twitterUrl)
          if (s.instagramUrl) setInstagramUrl(s.instagramUrl)
          if (s.youtubeUrl) setYoutubeUrl(s.youtubeUrl)
        }
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    loadSettings()
  }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          siteName,
          contactEmail,
          currency,
          allowGuestBrowse: String(allowGuestBrowse),
          requireLoginToRead: String(requireLoginToRead),
          facebookUrl,
          twitterUrl,
          instagramUrl,
          youtubeUrl,
        }),
      })

      const data = await res.json()
      if (data.success) {
        toast.success(data.data?.message || 'تم حفظ الإعدادات في قاعدة البيانات بنجاح!')
      } else {
        toast.error(data.error || 'فشل حفظ الإعدادات')
      }
    } catch {
      toast.error('حدث خطأ في الاتصال بالخادم')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="glass p-12 rounded-3xl border border-white/5 text-center text-xs text-gray-400">
        <span className="animate-spin text-2xl block mb-2">⚙️</span>
        جاري تحميل إعدادات الموقع...
      </div>
    )
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-white mb-1">إعدادات الموقع ⚙️</h1>
        <p className="text-gray-400 text-xs">تخصيص الهوية، بيانات الاتصال، روابط التواصل وإعدادات المتجر</p>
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
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">بريد التواصل والدعم</label>
              <input
                type="email"
                value={contactEmail}
                onChange={e => setContactEmail(e.target.value)}
                className="input-dark text-xs w-full"
                required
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
          <h2 className="text-sm font-bold text-white mb-4">روابط مواقع التواصل الاجتماعي</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">رابط فيسبوك</label>
              <input
                type="url"
                value={facebookUrl}
                onChange={e => setFacebookUrl(e.target.value)}
                className="input-dark text-xs w-full"
                placeholder="https://facebook.com/..."
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">رابط منصة X (تويتر)</label>
              <input
                type="url"
                value={twitterUrl}
                onChange={e => setTwitterUrl(e.target.value)}
                className="input-dark text-xs w-full"
                placeholder="https://x.com/..."
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">رابط انستجرام</label>
              <input
                type="url"
                value={instagramUrl}
                onChange={e => setInstagramUrl(e.target.value)}
                className="input-dark text-xs w-full"
                placeholder="https://instagram.com/..."
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">رابط قناة يوتيوب</label>
              <input
                type="url"
                value={youtubeUrl}
                onChange={e => setYoutubeUrl(e.target.value)}
                className="input-dark text-xs w-full"
                placeholder="https://youtube.com/@..."
              />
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

            <label className="flex items-center gap-2 text-xs text-gray-300 cursor-pointer bg-white/[0.02] p-3 rounded-xl border border-white/5 hover:border-primary/30 transition-all">
              <input
                type="checkbox"
                checked={requireLoginToRead}
                onChange={e => setRequireLoginToRead(e.target.checked)}
                className="rounded text-primary focus:ring-0 w-4 h-4"
              />
              <div>
                <span className="font-bold text-white block">إلزام تسجيل الدخول لقراءة الكتب (الكتب المجانية والمدفوعة) 🔒</span>
                <span className="text-[11px] text-gray-400 block mt-0.5">عند تفعيل هذا الخيار، سيتم تحويل أي زائر يفتح قارئ الكتاب مباشرة لصفحة تسجيل الدخول قبل السماح له بالقراءة.</span>
              </div>
            </label>
          </div>
        </div>

        <div className="pt-4 border-t border-white/5 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="btn-primary text-xs px-8 py-3 rounded-xl font-bold shadow-purple disabled:opacity-50"
          >
            {saving ? 'جاري الحفظ في قاعدة البيانات...' : 'حفظ الإعدادات'}
          </button>
        </div>
      </form>
    </div>
  )
}

'use client'

import React, { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { Lock, Settings } from 'lucide-react'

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
  const [smtpHost, setSmtpHost] = useState('')
  const [smtpPort, setSmtpPort] = useState('587')
  const [smtpUser, setSmtpUser] = useState('')
  const [smtpPass, setSmtpPass] = useState('')
  const [smtpFromName, setSmtpFromName] = useState('كتبك')
  const [socials, setSocials] = useState<{ url: string; icon: string; label: string }[]>([])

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
          if (s.smtp_host) setSmtpHost(s.smtp_host)
          if (s.smtp_port) setSmtpPort(s.smtp_port)
          if (s.smtp_user) setSmtpUser(s.smtp_user)
          if (s.smtp_from_name) setSmtpFromName(s.smtp_from_name)
          if (s.social_links) {
            try {
              const parsed = JSON.parse(s.social_links)
              if (Array.isArray(parsed)) setSocials(parsed)
            } catch {}
          } else {
            const legacy = [
              { url: s.youtubeUrl || '', icon: 'youtube', label: 'يوتيوب' },
              { url: s.facebookUrl || '', icon: 'facebook', label: 'فيسبوك' },
              { url: s.instagramUrl || '', icon: 'instagram', label: 'انستجرام' },
            ].filter(item => item.url)
            if (legacy.length) setSocials(legacy)
          }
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
          smtp_host: smtpHost,
          smtp_port: smtpPort,
          smtp_user: smtpUser,
          ...(smtpPass ? { smtp_pass: smtpPass } : {}),
          smtp_from_name: smtpFromName,
          social_links: JSON.stringify(socials.filter(item => item.url.trim())),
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
      <div className="glass p-12 rounded-3xl border border-black/[0.06] text-center text-xs text-ink-muted">
<Settings className="w-4 h-4" strokeWidth={1.75} />
        جاري تحميل إعدادات الموقع...
      </div>
    )
  }

  return (
    <div className="max-w-3xl space-y-6">
<div>
<h1 className="text-2xl sm:text-3xl font-black text-ink mb-1">إعدادات الموقع <Settings className="inline w-6 h-6 align-[-3px]" strokeWidth={1.75} /></h1>
<p className="text-ink-muted text-xs">تخصيص الهوية، بيانات الاتصال، روابط التواصل وإعدادات المتجر</p>
</div>
<form onSubmit={handleSave} className="glass p-6 sm:p-8 rounded-3xl border border-black/[0.06] space-y-6">
<div>
<h2 className="text-sm font-bold text-ink mb-4">الهوية والبيانات الأساسية</h2>
<div className="space-y-4">
<div>
<label className="block text-xs font-semibold text-ink-muted mb-1.5">اسم الموقع</label>
<input
                type="text"
                value={siteName}
                onChange={e => setSiteName(e.target.value)}
                className="input-dark text-xs w-full"
                required
              />
</div>
<div>
<label className="block text-xs font-semibold text-ink-muted mb-1.5">بريد التواصل والدعم</label>
<input
                type="email"
                value={contactEmail}
                onChange={e => setContactEmail(e.target.value)}
                className="input-dark text-xs w-full"
                required
              />
</div>
<div>
<label className="block text-xs font-semibold text-ink-muted mb-1.5">العملة الافتراضية للمتجر</label>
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
<div className="pt-4 border-t border-black/[0.06]">
<h2 className="text-sm font-bold text-ink mb-4">روابط مواقع التواصل الاجتماعي</h2>
<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
<div>
<label className="block text-xs font-semibold text-ink-muted mb-1.5">رابط فيسبوك</label>
<input
                type="url"
                value={facebookUrl}
                onChange={e => setFacebookUrl(e.target.value)}
                className="input-dark text-xs w-full"
                placeholder="https://facebook.com/..."
              />
</div>
<div>
<label className="block text-xs font-semibold text-ink-muted mb-1.5">رابط منصة X (تويتر)</label>
<input
                type="url"
                value={twitterUrl}
                onChange={e => setTwitterUrl(e.target.value)}
                className="input-dark text-xs w-full"
                placeholder="https://x.com/..."
              />
</div>
<div>
<label className="block text-xs font-semibold text-ink-muted mb-1.5">رابط انستجرام</label>
<input
                type="url"
                value={instagramUrl}
                onChange={e => setInstagramUrl(e.target.value)}
                className="input-dark text-xs w-full"
                placeholder="https://instagram.com/..."
              />
</div>
<div>
<label className="block text-xs font-semibold text-ink-muted mb-1.5">رابط قناة يوتيوب</label>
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
<div className="pt-4 border-t border-black/[0.06]">
<h2 className="text-sm font-bold text-ink mb-4">إعدادات القراءة والتحميل</h2>
<div className="space-y-3">
<label className="flex items-center gap-2 text-xs text-ink-muted cursor-pointer">
<input
                type="checkbox"
                checked={allowGuestBrowse}
                onChange={e => setAllowGuestBrowse(e.target.checked)}
                className="rounded text-primary focus:ring-0"
              />
<span>السماح للزوار غير المسجلين بتصفح واجهة المتجر والكتب</span>
</label>
<label className="flex items-center gap-2 text-xs text-ink-muted cursor-pointer bg-white/[0.02] p-3 rounded-xl border border-black/[0.06] hover:border-primary/30 transition-all">
<input
                type="checkbox"
                checked={requireLoginToRead}
                onChange={e => setRequireLoginToRead(e.target.checked)}
                className="rounded text-primary focus:ring-0 w-4 h-4"
              />
<div>
<span className="font-bold text-ink block">إلزام تسجيل الدخول لقراءة الكتب (الكتب المجانية والمدفوعة) <Lock className="inline w-4 h-4 align-[-2px]" strokeWidth={1.75} /></span>
<span className="text-[11px] text-ink-muted block mt-0.5">عند تفعيل هذا الخيار، سيتم تحويل أي زائر يفتح قارئ الكتاب مباشرة لصفحة تسجيل الدخول قبل السماح له بالقراءة.</span>
</div>
</label>
</div>
</div>
<div className="mt-8">
  <h3 className="mb-1 font-bold text-ink" style={{ fontSize: '16px' }}>روابط التواصل الاجتماعي</h3>
  <p className="mb-4 text-ink2" style={{ fontSize: '13px' }}>
    أضف الروابط اللي عايزها واختار أيقونتها. أي رابط فاضي مش هيظهر في الفوتر.
  </p>
  <div className="space-y-3">
    {socials.map((item, idx) => (
      <div key={idx} className="flex flex-wrap items-center gap-3 rounded-lg border bg-white p-3" style={{ borderColor: 'var(--border)' }}>
        <select
          value={item.icon}
          onChange={e => setSocials(prev => prev.map((x, i) => i === idx ? { ...x, icon: e.target.value } : x))}
          className="input-dark"
          style={{ height: '44px', fontSize: '14px', width: '150px' }}
        >
          {['youtube', 'whatsapp', 'tiktok', 'facebook', 'instagram', 'x', 'telegram', 'linkedin', 'globe'].map(icon => (
            <option key={icon} value={icon}>{icon}</option>
          ))}
        </select>
        <input
          value={item.url}
          onChange={e => setSocials(prev => prev.map((x, i) => i === idx ? { ...x, url: e.target.value } : x))}
          placeholder="https://..."
          className="input-dark flex-1"
          style={{ height: '44px', fontSize: '14px', minWidth: '200px' }}
        />
        <input
          value={item.label}
          onChange={e => setSocials(prev => prev.map((x, i) => i === idx ? { ...x, label: e.target.value } : x))}
          placeholder="الاسم"
          className="input-dark"
          style={{ height: '44px', fontSize: '14px', width: '130px' }}
        />
        <button
          type="button"
          onClick={() => setSocials(prev => prev.filter((_, i) => i !== idx))}
          className="rounded-md px-3 font-semibold"
          style={{ height: '44px', fontSize: '13px', color: 'var(--danger)', border: '1px solid var(--border)' }}
        >
          حذف
        </button>
      </div>
    ))}
    <button
      type="button"
      onClick={() => setSocials(prev => [...prev, { url: '', icon: 'youtube', label: '' }])}
      className="btn-gold"
      style={{ height: '44px', fontSize: '14px' }}
    >
      إضافة رابط
    </button>
  </div>
</div>

<div className="mt-8">
  <h3 className="mb-1 font-bold text-ink" style={{ fontSize: '16px' }}>إعدادات البريد (SMTP)</h3>
  <p className="mb-4 text-ink2" style={{ fontSize: '13px' }}>
    تُستخدم لإرسال رابط تعيين كلمة المرور. كلمة المرور محفوظة ومش بتتعرض تاني بعد الحفظ.
  </p>
  <div className="grid gap-4 sm:grid-cols-2">
    <div>
      <label className="mb-1.5 block font-semibold text-ink2" style={{ fontSize: '13px' }}>SMTP Host</label>
      <input value={smtpHost} onChange={e => setSmtpHost(e.target.value)} placeholder="smtp.gmail.com" className="input-dark w-full" style={{ height: '48px', fontSize: '14px' }} />
    </div>
    <div>
      <label className="mb-1.5 block font-semibold text-ink2" style={{ fontSize: '13px' }}>Port</label>
      <input value={smtpPort} onChange={e => setSmtpPort(e.target.value)} placeholder="587" className="input-dark w-full" style={{ height: '48px', fontSize: '14px' }} />
    </div>
    <div>
      <label className="mb-1.5 block font-semibold text-ink2" style={{ fontSize: '13px' }}>اسم المُرسل</label>
      <input value={smtpFromName} onChange={e => setSmtpFromName(e.target.value)} placeholder="كتبك" className="input-dark w-full" style={{ height: '48px', fontSize: '14px' }} />
    </div>
    <div>
      <label className="mb-1.5 block font-semibold text-ink2" style={{ fontSize: '13px' }}>البريد (User)</label>
      <input value={smtpUser} onChange={e => setSmtpUser(e.target.value)} placeholder="you@gmail.com" className="input-dark w-full" style={{ height: '48px', fontSize: '14px' }} />
    </div>
    <div className="sm:col-span-2">
      <label className="mb-1.5 block font-semibold text-ink2" style={{ fontSize: '13px' }}>كلمة مرور التطبيق (App Password)</label>
      <input type="password" value={smtpPass} onChange={e => setSmtpPass(e.target.value)} placeholder="اتركها فاضية لو مش عايز تغيّرها" className="input-dark w-full" style={{ height: '48px', fontSize: '14px' }} />
    </div>
  </div>
</div>

<div className="pt-4 border-t border-black/[0.06] flex justify-end">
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

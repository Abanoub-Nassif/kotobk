'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { Facebook, Instagram, Youtube, Twitter, Send, Linkedin, Globe, Music2, MessageCircle } from 'lucide-react'


const SOCIAL_ICONS: Record<string, any> = {
  youtube: Youtube,
  whatsapp: MessageCircle,
  tiktok: Music2,
  facebook: Facebook,
  instagram: Instagram,
  x: Twitter,
  twitter: Twitter,
  telegram: Send,
  linkedin: Linkedin,
}

function socialIcon(name?: string) {
  if (!name) return Globe
  return SOCIAL_ICONS[String(name).toLowerCase()] || Globe
}

export default function Footer() {
  const [settings, setSettings] = useState<{
    siteName?: string
    facebookUrl?: string
    twitterUrl?: string
    instagramUrl?: string
    youtubeUrl?: string
  }>({})

  useEffect(() => {
    async function loadSettings() {
      try {
        const res = await fetch('/api/admin/settings')
        const data = await res.json()
        if (data.success && data.data?.settings) {
          setSettings(data.data.settings)
        }
      } catch {
        // Fallback silently
      }
    }
    loadSettings()
  }, [])

  // الروابط الاجتماعية: قايمة من الإعدادات، وأي رابط فاضي ميتعرضش خالص
  const socials = (() => {
    const raw = (settings as any).social_links
    if (raw) {
      try {
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed)) {
          return parsed
            .filter((item: any) => item && typeof item.url === 'string' && item.url.trim())
            .map((item: any) => ({
              href: item.url.trim(),
              label: item.label || item.icon || 'رابط',
              Icon: socialIcon(item.icon),
            }))
        }
      } catch {
        // تجاهل لو القيمة مش JSON صالح
      }
    }

    return [
      { href: settings.youtubeUrl || '', label: 'يوتيوب', Icon: Youtube },
      { href: settings.facebookUrl || '', label: 'فيسبوك', Icon: Facebook },
      { href: settings.instagramUrl || '', label: 'انستجرام', Icon: Instagram },
    ].filter(item => item.href && item.href !== '#')
  })()

  const linkGroups = [
    {
      title: 'روابط سريعة',
      links: [
        { href: '/books', label: 'جميع الكتب' },
        { href: '/categories', label: 'التصنيفات' },
        { href: '/books?filter=free', label: 'كتب مجانية' },
        { href: '/books?filter=paid', label: 'كتب مدفوعة' },
        { href: '/videos', label: 'فيديوهات وملخصات' },
      ],
    },
    {
      title: 'حسابي',
      links: [
        { href: '/library', label: 'مكتبتي وقراءاتي' },
        { href: '/favorites', label: 'المفضلة' },
        { href: '/cart', label: 'سلة المشتريات' },
        { href: '/profile', label: 'الملف الشخصي' },
        { href: '/auth/login', label: 'تسجيل الدخول' },
      ],
    },
    {
      title: 'معلومات',
      links: [
        { href: '/about', label: 'من نحن' },
        { href: '/contact', label: 'اتصل بنا' },
        { href: '/faq', label: 'الأسئلة الشائعة' },
        { href: '/privacy', label: 'سياسة الخصوصية' },
        { href: '/terms', label: 'شروط الاستخدام' },
        { href: '/refund', label: 'سياسة الاسترجاع' },
      ],
    },
  ]

  return (
    <footer className="footer-glass mt-20">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-10 text-right">

          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2.5 mb-4">
              <span className="w-9 h-9 rounded-[10px] bg-white/10 flex items-center justify-center overflow-hidden">
                <img src="/icon.png" alt="كتبك" width={36} height={36} className="w-9 h-9" />
              </span>
              <span className="text-ink font-bold text-lg">{settings.siteName || 'كتبك'}</span>
            </Link>
            <p className="text-ink-muted text-sm leading-relaxed">
              متجرك الإلكتروني للكتب العربية والعالمية. اكتشف عوالم جديدة من المعرفة والإبداع.
            </p>
            <div className="flex gap-4 mt-5">
              {socials.map(s => (
                <a
                  key={s.label}
                  href={s.href}
                  target={s.href !== '#' ? '_blank' : '_self'}
                  rel="noreferrer"
                  title={s.label}
                  aria-label={s.label}
                  className="text-ink-faint hover:text-ink transition-colors"
                >
                  <s.Icon className="w-4 h-4" strokeWidth={1.75} />
                </a>
              ))}
            </div>
          </div>

          {linkGroups.map(group => (
            <div key={group.title}>
              <h3 className="text-ink font-semibold mb-4 text-sm">{group.title}</h3>
              <ul className="space-y-2.5">
                {group.links.map(link => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-ink-muted hover:text-ink text-sm transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-black/[0.08] mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-ink-faint text-xs">
            © {new Date().getFullYear()} {settings.siteName || 'كتبك | KOTOBK'}. جميع الحقوق محفوظة.
          </p>
          <p className="text-ink-faint text-xs">صُنع للقراء العرب</p>
        </div>
      </div>
    </footer>
  )
}

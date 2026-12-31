'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { ArrowLeft, Facebook, Instagram, Youtube, Twitter } from 'lucide-react'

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

  const facebookUrl = settings.facebookUrl || '#'
  const twitterUrl = settings.twitterUrl || '#'
  const instagramUrl = settings.instagramUrl || '#'
  const youtubeUrl = settings.youtubeUrl || '#'

  const socials = [
    { href: twitterUrl, label: 'تويتر / X', Icon: Twitter },
    { href: facebookUrl, label: 'فيسبوك', Icon: Facebook },
    { href: instagramUrl, label: 'انستجرام', Icon: Instagram },
    { href: youtubeUrl, label: 'يوتيوب', Icon: Youtube },
  ]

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
    <footer className="border-t border-black/[0.08] mt-20">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 text-right">

          {/* Brand */}
          <div>
            <Link href="/" className="flex items-center gap-2.5 mb-4">
              <span className="w-9 h-9 rounded-[10px] bg-primary flex items-center justify-center">
                <span className="text-[#14100A] font-bold text-lg">ك</span>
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
                    <Link href={link.href} className="text-ink-muted hover:text-ink text-sm transition-colors flex items-center gap-2">
                      <ArrowLeft className="w-3 h-3 text-ink-faint" strokeWidth={2} />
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

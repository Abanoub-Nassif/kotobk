'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'
import { useCart } from '@/hooks/useCart'
import { useRouter, usePathname } from 'next/navigation'
import Image from 'next/image'
import { Home, BookOpen, LayoutGrid, Gift, Tag, Film, Search, ShoppingCart, Heart, Menu, X, User, Settings, LogOut } from 'lucide-react'

export default function Navbar() {
  const { data: session } = useSession()
  const { state: cart } = useCart()
  const router = useRouter()
  const pathname = usePathname()
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const navRef = useRef<HTMLDivElement | null>(null)
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([])
  const [indicator, setIndicator] = useState({ left: 0, width: 0, ready: false })
  const [activeHref, setActiveHref] = useState<string>(pathname)

  useEffect(() => {
    // نحدد اللينك النشط من العنوان الحقيقي (بما فيه ?filter=free / ?filter=paid)
    const filter = typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('filter')
      : null
    const match = navLinks.find(l => {
      const [path, query] = l.href.split('?')
      if (path !== pathname) return false
      if (!query) return !filter
      return new URLSearchParams(query).get('filter') === filter
    })
    setActiveHref(match ? match.href : pathname)
  }, [pathname])

  useEffect(() => {
    const place = () => {
      const idx = navLinks.findIndex(l => l.href === activeHref)
      const el = linkRefs.current[idx >= 0 ? idx : 0]
      if (el) setIndicator({ left: el.offsetLeft, width: el.offsetWidth, ready: true })
    }
    place()
    window.addEventListener('resize', place)
    // بعد ما الخطوط تتحمّل الأعراض بتتغير، فنعيد الحساب
    const t = window.setTimeout(place, 400)
    return () => {
      window.removeEventListener('resize', place)
      window.clearTimeout(t)
    }
  }, [activeHref, pathname])

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
      setIsSearchOpen(false)
      setSearchQuery('')
    }
  }

  const navLinks = [
    { href: '/', label: 'الرئيسية', Icon: Home },
    { href: '/books', label: 'الكتب', Icon: BookOpen },
    { href: '/categories', label: 'التصنيفات', Icon: LayoutGrid },
    { href: '/books?filter=free', label: 'المجانية', Icon: Gift },
    { href: '/books?filter=paid', label: 'المدفوعة', Icon: Tag },
    { href: '/videos', label: 'الفيديوهات', Icon: Film },
  ]

  return (
    <>
      <nav className={`glass-nav fixed top-0 right-0 left-0 z-50 transition-shadow duration-300 ${
        isScrolled ? 'shadow-lg' : ''
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="flex items-center justify-between h-16">

            {/* Logo */}
            <Link href="/" className="flex items-center gap-2.5">
              <img src="/icon.png" alt="كتبك" width={36} height={36} className="w-9 h-9 rounded-[10px]" />
              <span className="text-ink font-bold text-lg">كتبك</span>
            </Link>

            {/* Desktop nav */}
            <div ref={navRef} className="relative hidden items-center gap-1 lg:flex">
              <span
                aria-hidden="true"
                className="nav-indicator"
                style={{
                  width: indicator.width,
                  transform: `translateX(${indicator.left}px)`,
                  opacity: indicator.ready ? 1 : 0,
                }}
              />
              {navLinks.map((link, i) => {
                const active = activeHref === link.href
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setActiveHref(link.href)}
                    ref={el => { linkRefs.current[i] = el }}
                    style={active ? { color: 'var(--accent-strong)' } : undefined}
                    className={`relative z-10 flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[10px] px-3 py-2 transition-colors ${
                      active ? 'font-semibold' : 'text-ink2 hover:text-ink'
                    }`}
                  >
                    <link.Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
                    {link.label}
                  </Link>
                )
              })}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1">
              <div className="relative">
                <button
                  onClick={() => setIsSearchOpen(!isSearchOpen)}
                  aria-label="بحث"
                  className="p-3 text-ink-muted hover:text-ink transition-colors"
                >
                  <Search className="w-5 h-5" strokeWidth={1.75} />
                </button>
                {isSearchOpen && (
                  <div className="absolute top-12 left-0 w-72 glass-dark rounded-xl p-3 shadow-purple-lg">
                    <form onSubmit={handleSearch} className="flex gap-2">
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        placeholder="ابحث عن كتاب..."
                        className="input-dark text-sm flex-1"
                        autoFocus
                      />
                      <button type="submit" className="btn-primary px-3 py-2 text-sm">بحث</button>
                    </form>
                  </div>
                )}
              </div>

              <Link href="/cart" aria-label="السلة" className="relative p-3 text-ink-muted hover:text-ink transition-colors">
                <ShoppingCart className="w-5 h-5" strokeWidth={1.75} />
                {cart.items.length > 0 && (
                  <span className="absolute top-0.5 left-0.5 text-[10px] font-bold text-primary">
                    {cart.items.length}
                  </span>
                )}
              </Link>

              <Link href="/favorites" aria-label="المفضلة" className="p-3 text-ink-muted hover:text-ink transition-colors">
                <Heart className="w-5 h-5" strokeWidth={1.75} />
              </Link>

              {session ? (
                <div className="relative">
                  <button
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="flex items-center p-1"
                  >
                    <span className="w-8 h-8 rounded-full overflow-hidden flex items-center justify-center bg-dark-100">
                      {session.user?.image ? (
                        <Image src={session.user.image} alt={session.user.name || ''} width={32} height={32} className="object-cover" />
                      ) : (
                        <span className="text-ink text-sm font-bold">
                          {session.user?.name?.charAt(0) || '؟'}
                        </span>
                      )}
                    </span>
                  </button>
                  {isUserMenuOpen && (
                    <div className="absolute top-12 left-0 w-56 glass-dark rounded-xl p-2 shadow-purple-lg">
                      <div className="px-3 py-2 border-b border-black/[0.08] mb-1">
                        <p className="text-ink font-semibold text-sm">{session.user?.name}</p>
                        <p className="text-ink-muted text-xs mt-0.5">{session.user?.email}</p>
                      </div>
                      <Link href="/profile" className="flex items-center gap-2.5 px-3 py-2 text-ink-muted hover:text-ink text-sm transition-colors" onClick={() => setIsUserMenuOpen(false)}>
                        <User className="w-4 h-4" strokeWidth={1.75} /> الملف الشخصي
                      </Link>
                      <Link href="/library" className="flex items-center gap-2.5 px-3 py-2 text-ink-muted hover:text-ink text-sm transition-colors" onClick={() => setIsUserMenuOpen(false)}>
                        <BookOpen className="w-4 h-4" strokeWidth={1.75} /> مكتبتي
                      </Link>
                      {(session.user as any)?.role === 'admin' && (
                        <Link href="/admin" className="flex items-center gap-2.5 px-3 py-2 text-ink-muted hover:text-ink text-sm transition-colors" onClick={() => setIsUserMenuOpen(false)}>
                          <Settings className="w-4 h-4" strokeWidth={1.75} /> لوحة التحكم
                        </Link>
                      )}
                      <button
                        onClick={() => { signOut(); setIsUserMenuOpen(false) }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-ink-muted hover:text-ink text-sm transition-colors"
                      >
                        <LogOut className="w-4 h-4" strokeWidth={1.75} /> تسجيل الخروج
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link href="/auth/login" className="hidden sm:flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink transition-colors px-2">
                  <User className="w-4 h-4" strokeWidth={1.75} /> دخول
                </Link>
              )}

              <button
                onClick={() => setIsMobileOpen(true)}
                aria-label="القائمة"
                className="lg:hidden p-3 text-ink-muted hover:text-ink transition-colors"
              >
                <Menu className="w-6 h-6" strokeWidth={1.75} />
              </button>

            </div>
          </div>
        </div>
      </nav>

      {isMobileOpen && (
        <div className="fixed inset-0 z-[60]" onClick={() => setIsMobileOpen(false)}>
          <div className="absolute inset-0 bg-[rgba(9,18,30,0.18)] backdrop-blur-[2px]" />
        </div>
      )}

      <div className={`mobile-menu ${isMobileOpen ? 'open' : ''} z-[70]`}>
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-4 border-b border-black/[0.08]">
            <Link href="/" onClick={() => setIsMobileOpen(false)} className="flex items-center gap-2.5">
              <img src="/icon.png" alt="كتبك" width={32} height={32} className="w-8 h-8 rounded-[10px]" />
              <span className="text-ink font-bold">كتبك</span>
            </Link>
            <button onClick={() => setIsMobileOpen(false)} aria-label="إغلاق" className="p-3 text-ink-muted hover:text-ink">
              <X className="w-5 h-5" strokeWidth={1.75} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-1">
            {navLinks.map(link => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsMobileOpen(false)}
                className={`flex items-center gap-3 py-3 text-sm font-medium transition-colors ${
                  activeHref === link.href ? 'text-ink font-semibold' : 'text-ink-muted hover:text-ink'
                }`}
              >
                <link.Icon className="w-4 h-4" strokeWidth={1.75} />
                {link.label}
              </Link>
            ))}
          </div>

          <div className="p-4 border-t border-black/[0.08]">
            {session ? (
              <div className="space-y-1">
                <Link href="/library" onClick={() => setIsMobileOpen(false)} className="flex items-center gap-3 py-3 text-ink-muted hover:text-ink text-sm">
                  <BookOpen className="w-4 h-4" strokeWidth={1.75} /> مكتبتي
                </Link>
                <button
                  onClick={() => { signOut(); setIsMobileOpen(false) }}
                  className="w-full flex items-center gap-3 py-3 text-ink-muted hover:text-ink text-sm"
                >
                  <LogOut className="w-4 h-4" strokeWidth={1.75} /> تسجيل الخروج
                </button>
              </div>
            ) : (
              <Link href="/auth/login" onClick={() => setIsMobileOpen(false)} className="btn-primary w-full">
                تسجيل الدخول
              </Link>
            )}
          </div>
        </div>
      </div>

      {(isUserMenuOpen || isSearchOpen) && (
        <div className="fixed inset-0 z-40" onClick={() => { setIsUserMenuOpen(false); setIsSearchOpen(false) }} />
      )}
    </>
  )
}

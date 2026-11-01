'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'
import { useCart } from '@/hooks/useCart'
import { useRouter, usePathname } from 'next/navigation'
import Image from 'next/image'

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
    { href: '/', label: 'الرئيسية', icon: '🏠' },
    { href: '/books', label: 'الكتب', icon: '📚' },
    { href: '/categories', label: 'التصنيفات', icon: '📂' },
    { href: '/books?filter=free', label: 'المجانية', icon: '🎁' },
    { href: '/books?filter=paid', label: 'المدفوعة', icon: '💎' },
    { href: '/videos', label: 'الفيديوهات', icon: '🎬' },
  ]

  return (
    <>
      <nav className={`fixed top-0 right-0 left-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-dark-50/95 backdrop-blur-xl border-b border-primary/20 shadow-lg'
          : 'bg-transparent'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary-800 flex items-center justify-center shadow-purple group-hover:shadow-purple-lg transition-all duration-300">
                <span className="text-white font-bold text-lg">ك</span>
              </div>
              <div>
                <span className="text-white font-bold text-xl">كتبك</span>
                <span className="text-primary-400 text-xs block leading-none">KOTOBK</span>
              </div>
            </Link>

            {/* Desktop Nav Links */}
            <div className="hidden lg:flex items-center gap-1">
              {navLinks.map(link => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-1.5 ${
                    pathname === link.href
                      ? 'bg-primary/20 text-primary-300 border border-primary/30'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <span>{link.icon}</span>
                  {link.label}
                </Link>
              ))}
            </div>

            {/* Right side actions */}
            <div className="flex items-center gap-2">
              
              {/* Search */}
              <div className="relative">
                <button
                  onClick={() => setIsSearchOpen(!isSearchOpen)}
                  className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/10 transition-all"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </button>
                {isSearchOpen && (
                  <div className="absolute top-12 left-0 w-72 glass-dark rounded-2xl p-3 shadow-purple border border-primary/20 animate-slide-down">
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

              {/* Cart */}
              <Link href="/cart" className="relative p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/10 transition-all">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                {cart.items.length > 0 && (
                  <span className="absolute -top-1 -left-1 w-5 h-5 bg-primary rounded-full flex items-center justify-center text-white text-xs font-bold">
                    {cart.items.length}
                  </span>
                )}
              </Link>

              {/* Favorites */}
              {session && (
                <Link href="/profile?tab=favorites" className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/10 transition-all">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                </Link>
              )}

              {/* User Menu */}
              {session ? (
                <div className="relative">
                  <button
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="flex items-center gap-2 p-1 rounded-xl hover:bg-white/10 transition-all"
                  >
                    <div className="w-8 h-8 rounded-full bg-primary/30 border border-primary/50 overflow-hidden flex items-center justify-center">
                      {session.user?.image ? (
                        <Image src={session.user.image} alt={session.user.name || ''} width={32} height={32} className="object-cover" />
                      ) : (
                        <span className="text-white text-sm font-bold">
                          {session.user?.name?.charAt(0) || '?'}
                        </span>
                      )}
                    </div>
                  </button>
                  {isUserMenuOpen && (
                    <div className="absolute top-12 left-0 w-52 glass-dark rounded-2xl p-2 shadow-purple border border-primary/20 animate-slide-down">
                      <div className="px-3 py-2 border-b border-white/10 mb-2">
                        <p className="text-white font-semibold text-sm">{session.user?.name}</p>
                        <p className="text-gray-400 text-xs">{session.user?.email}</p>
                      </div>
                      <Link href="/profile" className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-300 hover:text-white hover:bg-white/10 text-sm transition-all" onClick={() => setIsUserMenuOpen(false)}>
                        <span>👤</span> الملف الشخصي
                      </Link>
                      <Link href="/library" className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-300 hover:text-white hover:bg-white/10 text-sm transition-all" onClick={() => setIsUserMenuOpen(false)}>
                        <span>📖</span> مكتبتي
                      </Link>
                      {(session.user as any)?.role === 'admin' && (
                        <Link href="/admin" className="flex items-center gap-2 px-3 py-2 rounded-lg text-primary-300 hover:text-primary-200 hover:bg-primary/10 text-sm transition-all" onClick={() => setIsUserMenuOpen(false)}>
                          <span>⚙️</span> لوحة التحكم
                        </Link>
                      )}
                      <button
                        onClick={() => { signOut(); setIsUserMenuOpen(false) }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-red-400 hover:text-red-300 hover:bg-red-500/10 text-sm transition-all"
                      >
                        <span>🚪</span> تسجيل الخروج
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link href="/auth/login" className="btn-primary text-sm px-4 py-2 hidden sm:flex items-center gap-1">
                  <span>🔐</span> دخول
                </Link>
              )}

              {/* Mobile menu button */}
              <button
                onClick={() => setIsMobileOpen(true)}
                className="lg:hidden p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/10 transition-all"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-[60]" onClick={() => setIsMobileOpen(false)}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
        </div>
      )}

      {/* Mobile Sidebar */}
      <div className={`mobile-menu ${isMobileOpen ? 'open' : ''} z-[70]`}>
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-4 border-b border-primary/20">
            <Link href="/" onClick={() => setIsMobileOpen(false)} className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-primary-800 flex items-center justify-center">
                <span className="text-white font-bold">ك</span>
              </div>
              <span className="text-white font-bold">كتبك</span>
            </Link>
            <button onClick={() => setIsMobileOpen(false)} className="p-2 text-gray-400 hover:text-white">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-1">
            {navLinks.map(link => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsMobileOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  pathname === link.href
                    ? 'bg-primary/20 text-primary-300 border border-primary/30'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <span className="text-lg">{link.icon}</span>
                {link.label}
              </Link>
            ))}
          </div>

          <div className="p-4 border-t border-primary/20">
            {session ? (
              <div className="space-y-2">
                <Link href="/library" onClick={() => setIsMobileOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-300 hover:text-white hover:bg-white/5 text-sm">
                  <span>📖</span> مكتبتي
                </Link>
                <button
                  onClick={() => { signOut(); setIsMobileOpen(false) }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 text-sm"
                >
                  <span>🚪</span> تسجيل الخروج
                </button>
              </div>
            ) : (
              <Link href="/auth/login" onClick={() => setIsMobileOpen(false)} className="btn-primary w-full text-center block">
                تسجيل الدخول
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Click outside to close menus */}
      {(isUserMenuOpen || isSearchOpen) && (
        <div className="fixed inset-0 z-40" onClick={() => { setIsUserMenuOpen(false); setIsSearchOpen(false) }} />
      )}
    </>
  )
}

'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'

export default function HeroSection() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-hero">
      {/* Animated background particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {mounted && Array.from({ length: 20 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-primary-400 rounded-full opacity-30"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animation: `float ${3 + Math.random() * 4}s ease-in-out infinite`,
            }}
          />
        ))}
        {/* Purple glow circles */}
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-1/4 w-64 h-64 bg-primary-800/20 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-32 text-center">
        <div className={`transition-all duration-1000 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'}`}>
          {/* Badge */}
          <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-2 mb-8 border border-primary/30">
            <span className="text-gold text-sm">✨</span>
            <span className="text-primary-300 text-sm font-medium">مكتبتك الإلكترونية العربية الأولى</span>
          </div>

          {/* Main heading */}
          <h1 className="text-4xl sm:text-6xl md:text-7xl font-black text-white mb-6 leading-tight">
            عالم من الكتب
            <br />
            <span className="text-gradient">... بين يديك</span>
          </h1>

          <p className="text-gray-400 text-lg sm:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
            اكتشف عوالم جديدة، واقرأ قصصًا ومعارف لا تنتهي مع كتبك.
            <br />
            <span className="text-primary-300">آلاف الكتب بين يديك في أي وقت وأي مكان.</span>
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/books" className="btn-primary px-8 py-4 text-lg rounded-2xl flex items-center gap-2 animate-glow-pulse">
              <span>📚</span>
              اكتشف الكتب
            </Link>
            <Link href="/books?filter=free" className="btn-secondary px-8 py-4 text-lg rounded-2xl flex items-center gap-2">
              <span>🎁</span>
              الكتب المجانية
            </Link>
          </div>

          {/* Stats */}
          <div className="flex items-center justify-center gap-8 mt-16">
            {[
              { icon: '📚', label: 'كتاب', value: '∞' },
              { icon: '👥', label: 'قارئ', value: '∞' },
              { icon: '⭐', label: 'تقييم', value: '5.0' },
            ].map((stat, i) => (
              <div key={i} className="text-center">
                <div className="text-2xl mb-1">{stat.icon}</div>
                <div className="text-white font-bold text-xl">{stat.value}</div>
                <div className="text-gray-500 text-sm">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Floating Book Covers Decoration */}
        <div className="absolute top-1/4 right-8 hidden xl:block animate-float opacity-20">
          <div className="w-24 h-32 bg-gradient-to-br from-primary to-primary-800 rounded-lg shadow-purple-lg transform rotate-12" />
        </div>
        <div className="absolute bottom-1/3 left-8 hidden xl:block opacity-20" style={{ animation: 'float 4s ease-in-out infinite reverse' }}>
          <div className="w-20 h-28 bg-gradient-to-br from-primary-400 to-primary rounded-lg shadow-purple transform -rotate-6" />
        </div>
        <div className="absolute top-1/3 left-16 hidden xl:block opacity-15" style={{ animation: 'float 5s ease-in-out infinite' }}>
          <div className="w-16 h-22 bg-gradient-to-br from-gold to-gold-dark rounded-lg transform rotate-3" />
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
        <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </section>
  )
}

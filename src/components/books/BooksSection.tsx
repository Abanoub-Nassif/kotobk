'use client'

import { useEffect, useRef, useState } from 'react'
import BookCard from './BookCard'

interface Book {
  id: string
  title: string
  author: string
  cover: string | null
  price: number
  isFree: boolean
  isFeatured: boolean
  readCount: number
  salesCount: number
  category: { name: string } | null
  reviews?: { rating: number }[]
}

interface BooksSectionProps {
  title: string
  subtitle?: string
  books: Book[]
  emptyMessage?: string
  viewAllHref?: string
}

export default function BooksSection({ title, subtitle, books, emptyMessage, viewAllHref }: BooksSectionProps) {
  const [isVisible, setIsVisible] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setIsVisible(true) },
      { threshold: 0.1 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  return (
    <section ref={ref} className={`py-12 transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="section-title">{title}</h2>
            {subtitle && <p className="section-subtitle">{subtitle}</p>}
          </div>
          {viewAllHref && books.length > 0 && (
            <a href={viewAllHref} className="btn-secondary text-sm px-4 py-2 flex items-center gap-1">
              عرض الكل
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </a>
          )}
        </div>

        {books.length === 0 ? (
          <div className="text-center py-16 glass rounded-2xl border border-white/5">
            <div className="text-6xl mb-4">📚</div>
            <p className="text-gray-400">{emptyMessage || 'لا توجد كتب متاحة حالياً'}</p>
          </div>
        ) : (
          <div className="books-grid">
            {books.map((book, index) => (
              <div
                key={book.id}
                className="animate-fadeInUp"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <BookCard book={book} />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

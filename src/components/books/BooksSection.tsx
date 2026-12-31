'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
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
  pages?: number | null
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
      { threshold: 0.05 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  return (
    <section
      ref={ref}
      className={`py-12 sm:py-16 transition-opacity duration-700 ${isVisible ? 'opacity-100' : 'opacity-0'}`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div className="text-right">
            <h2 className="section-title">{title}</h2>
            {subtitle && <p className="section-subtitle">{subtitle}</p>}
          </div>
          {viewAllHref && books.length > 0 && (
            <Link href={viewAllHref} className="link-quiet shrink-0">
              عرض الكل
              <ArrowLeft className="w-4 h-4" />
            </Link>
          )}
        </div>

        {books.length === 0 ? (
          <div className="text-center py-16 glass rounded-2xl">
            <p className="text-ink-muted type-body">{emptyMessage || 'لا توجد كتب متاحة حالياً'}</p>
          </div>
        ) : (
          <div className="books-grid">
            {books.map((book, index) => (
              <div
                key={book.id}
                className="animate-fadeInUp"
                style={{ animationDelay: `${index * 40}ms` }}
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

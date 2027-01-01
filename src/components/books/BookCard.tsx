'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useCart } from '@/hooks/useCart'
import { formatPrice } from '@/lib/utils'
import toast from 'react-hot-toast'
import ImageWithFallback from '@/components/ImageWithFallback'
import { Heart, ShoppingCart, Check, Eye, Star, BookOpen } from 'lucide-react'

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

export default function BookCard({ book }: { book: Book }) {
  const { data: session } = useSession()
  const { addItem, isInCart } = useCart()
  const [isFavorited, setIsFavorited] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const avgRating = book.reviews?.length
    ? book.reviews.reduce((s, r) => s + r.rating, 0) / book.reviews.length
    : 0

  const handleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!session) {
      toast.error('يجب تسجيل الدخول أولًا')
      return
    }
    setIsLoading(true)
    try {
      const res = await fetch('/api/favorites', {
        method: isFavorited ? 'DELETE' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookId: book.id }),
      })
      if (res.ok) {
        setIsFavorited(!isFavorited)
        toast.success(isFavorited ? 'تمت الإزالة من المفضلة' : 'تمت الإضافة للمفضلة')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (isInCart(book.id)) {
      toast('الكتاب موجود في السلة بالفعل')
      return
    }
    addItem({
      id: book.id,
      title: book.title,
      author: book.author,
      cover: book.cover,
      price: book.price,
    })
    toast.success('تمت الإضافة للسلة')
  }

  const inCart = isInCart(book.id)

  return (
    <Link href={`/books/${book.id}`} className="book-card group block">
      <div className="glass rounded-2xl overflow-hidden">

        {/* الغلاف — نفس النسبة والمقاس لكل الكتب */}
        <div className="relative aspect-[2/3] bg-dark-100 overflow-hidden rounded-t-2xl">
          {book.cover ? (
            <ImageWithFallback
              src={book.cover}
              alt={book.title}
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              fallback={
                <div className="w-full h-full flex flex-col items-center justify-center gap-2 px-3 cover-fallback">
                  <BookOpen className="w-10 h-10 text-primary/70" strokeWidth={1.4} />
                  <p className="text-ink-muted text-[11px] text-center line-clamp-3 leading-5">{book.title}</p>
                </div>
              }
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-2 px-3 cover-fallback">
              <BookOpen className="w-10 h-10 text-primary/70" strokeWidth={1.4} />
              <p className="text-ink-muted text-[11px] text-center line-clamp-3 leading-5">{book.title}</p>
            </div>
          )}

          {/* تلميح عند المرور */}
          <div className="book-overlay absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent flex flex-col justify-end p-3">
            <p className="text-white text-xs font-semibold line-clamp-2 mb-1">{book.title}</p>
            <p className="text-white/80 text-xs">
              {book.isFree ? 'مجاني' : formatPrice(book.price)}
            </p>
          </div>

          {book.isFeatured && (
            <span className="absolute top-2 right-2 badge-featured">مميز</span>
          )}

          <button
            onClick={handleFavorite}
            disabled={isLoading}
            aria-label="إضافة للمفضلة"
            className="book-heart absolute top-2 left-2 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-[rgba(9,18,30,0.55)] backdrop-blur-sm transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 md:opacity-0 md:group-hover:opacity-100"
          >
            <Heart
              className="h-5 w-5 text-white"
              fill={isFavorited ? 'currentColor' : 'none'}
              strokeWidth={1.75}
            />
          </button>
        </div>

        {/* المعلومات: المؤلف والتصنيف والصفحات والسعر */}
        <div className="p-4 text-right">
          <h3 className="text-ink font-semibold line-clamp-2" style={{ fontSize: '16px', lineHeight: 1.4 }}>{book.title}</h3>
          <p className="text-ink-muted text-xs mt-0.5 line-clamp-1">{book.author}</p>
          <p className="text-ink-faint text-xs mt-0.5 line-clamp-1">
            {book.category ? book.category.name : 'بدون تصنيف'}
            {book.pages ? ` · ${book.pages} صفحة` : ''}
          </p>

          <div className="flex items-center justify-between mt-2">
            <span className="font-bold text-ink" style={{ fontSize: '15px' }}>
              {book.isFree ? 'مجاني' : formatPrice(book.price)}
            </span>
            <span className="flex items-center gap-1 text-ink-faint text-xs">
              {avgRating > 0 ? (
                <>
                  <Star className="w-3 h-3 text-primary" fill="currentColor" strokeWidth={0} />
                  {avgRating.toFixed(1)}
                </>
              ) : (
                <>
                  <Eye className="w-3 h-3" strokeWidth={1.75} />
                  {book.readCount}
                </>
              )}
            </span>
          </div>

          {!book.isFree && (
            <button
              onClick={handleAddToCart}
              className={`w-full mt-2.5 py-2 rounded-[10px] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                inCart
                  ? 'border border-black/[0.10] text-ink-muted'
                  : 'border border-black/[0.12] text-ink hover:border-black/25 hover:bg-black/[0.04]'
              }`}
            >
              {inCart ? <Check className="w-3.5 h-3.5" strokeWidth={2} /> : <ShoppingCart className="w-3.5 h-3.5" strokeWidth={1.75} />}
              {inCart ? 'في السلة' : 'أضف للسلة'}
            </button>
          )}
        </div>
      </div>
    </Link>
  )
}

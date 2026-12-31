'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCart } from '@/hooks/useCart'
import { useSession } from 'next-auth/react'
import toast from 'react-hot-toast'
import { BookOpen, CreditCard, ShoppingCart } from 'lucide-react'

interface BookActionButtonsProps {
  bookId: string
  title: string
  author: string
  cover: string | null
  price: number
  isFree: boolean
  hasPurchased: boolean
}

export default function BookActionButtons({
  bookId,
  title,
  author,
  cover,
  price,
  isFree,
  hasPurchased,
}: BookActionButtonsProps) {
  const router = useRouter()
  const { data: session } = useSession()
  const { addItem, isInCart } = useCart()
  const [loading, setLoading] = useState(false)

  // Can read immediately if it's free OR user already bought it
  const canRead = isFree || hasPurchased

  const handleAddToCart = () => {
    if (isInCart(bookId)) {
      toast('الكتاب موجود بالفعل في سلة مشترياتك', { icon: '' })
      router.push('/cart')
      return
    }
    addItem({ id: bookId, title, author, cover, price })
    toast.success('تمت إضافة الكتاب إلى السلة')
  }

  const handleInstantBuy = () => {
    if (!session) {
      toast.error('يرجى تسجيل الدخول أولاً لإتمام الشراء')
      router.push(`/auth/login?callbackUrl=/books/${bookId}`)
      return
    }
    if (!isInCart(bookId)) {
      addItem({ id: bookId, title, author, cover, price })
    }
    router.push('/checkout')
  }

  return (
    <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-black/[0.06]">
      {canRead ? (
        <Link
          href={`/books/${bookId}/read`}
          className="btn-primary flex-1 py-4 text-center text-base font-bold rounded-xl flex items-center justify-center gap-2 shadow-purple-lg"
        >
<BookOpen className="w-4 h-4" strokeWidth={1.75} />
<span>اقرأ الآن مجاناً</span>
</Link>
      ) : (
        <>
<button
            onClick={handleInstantBuy}
            className="btn-gold flex-1 py-4 text-center text-base font-bold rounded-xl flex items-center justify-center gap-2 shadow-purple"
          >
<CreditCard className="w-4 h-4" strokeWidth={1.75} />
<span>شراء الكتاب الآن</span>
</button>
<button
            onClick={handleAddToCart}
            className={`px-6 py-4 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${
              isInCart(bookId)
                ? 'bg-primary/20 text-primary border border-primary/40'
                : 'btn-secondary'
            }`}
          >
<ShoppingCart className="w-4 h-4" strokeWidth={1.75} />
<span>{isInCart(bookId) ? 'في السلة' : 'أضف للسلة'}</span>
</button>
</>
      )}
    </div>
  )
}

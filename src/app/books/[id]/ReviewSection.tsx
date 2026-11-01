'use client'

import React, { useState } from 'react'
import { useSession } from 'next-auth/react'
import toast from 'react-hot-toast'
import { formatDate } from '@/lib/utils'

interface Review {
  id: string
  rating: number
  comment: string | null
  createdAt: Date | string
  user: { name: string; avatar: string | null }
}

interface ReviewSectionProps {
  bookId: string
  reviews: Review[]
  userRating?: number
}

export default function ReviewSection({ bookId, reviews: initialReviews, userRating }: ReviewSectionProps) {
  const { data: session } = useSession()
  const [reviews, setReviews] = useState<Review[]>(initialReviews)
  const [rating, setRating] = useState(userRating || 5)
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!session) {
      toast.error('يجب تسجيل الدخول لإضافة مراجعة')
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookId, rating, comment }),
      })
      const data = await res.json()
      if (data.success) {
        toast.success(data.data.message || 'تم حفظ تقييمك')
        setReviews([data.data.review, ...reviews.filter(r => r.user.name !== session.user?.name)])
        setComment('')
      } else {
        toast.error(data.error || 'حدث خطأ')
      }
    } catch {
      toast.error('فشل إرسال التقييم')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mb-16">
      <h2 className="section-title mb-6">آراء وتقييمات القراء 💬</h2>

      {/* Add Review Box */}
      {session ? (
        <form onSubmit={handleSubmit} className="glass p-6 rounded-2xl border border-white/5 mb-8">
          <h3 className="text-sm font-bold text-white mb-3">أضف تقييمك للكتاب:</h3>
          
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xs text-gray-400">تقييمك:</span>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map(star => (
                <button
                  type="button"
                  key={star}
                  onClick={() => setRating(star)}
                  className={`text-2xl transition-transform hover:scale-125 ${
                    star <= rating ? 'text-amber-400' : 'text-gray-600'
                  }`}
                >
                  ★
                </button>
              ))}
            </div>
          </div>

          <textarea
            value={comment}
            onChange={e => setComment(e.target.value)}
            placeholder="اكتب رأيك الصادق في هذا الكتاب لمساعدة القراء الآخرين..."
            rows={3}
            className="input-dark text-sm w-full mb-3"
          />

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary text-xs px-5 py-2.5 rounded-xl font-bold disabled:opacity-50"
          >
            {submitting ? 'جاري الإرسال...' : 'إرسال التقييم'}
          </button>
        </form>
      ) : (
        <div className="glass p-4 rounded-xl border border-white/5 mb-8 text-center text-xs text-gray-400">
          <span>سجل الدخول لإضافة تقييمك ومراجعتك لهذا الكتاب.</span>
        </div>
      )}

      {/* Reviews List */}
      {reviews.length === 0 ? (
        <div className="text-center py-8 text-gray-500 text-sm">
          لا توجد مراجعات بعد. كن أول من يقيّم هذا الكتاب!
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map(rev => (
            <div key={rev.id} className="glass p-4 rounded-xl border border-white/5">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary-300">
                    {rev.user.name.charAt(0)}
                  </div>
                  <span className="text-xs font-bold text-white">{rev.user.name}</span>
                </div>
                <div className="flex items-center gap-1 text-amber-400 text-xs">
                  {'★'.repeat(rev.rating)}
                </div>
              </div>
              {rev.comment && <p className="text-gray-300 text-xs leading-relaxed">{rev.comment}</p>}
              <span className="text-[10px] text-gray-500 mt-2 block">{formatDate(rev.createdAt)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

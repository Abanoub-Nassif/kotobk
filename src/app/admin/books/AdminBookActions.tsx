'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { Pencil, Trash2 , Eye, EyeOff } from 'lucide-react'

export default function AdminBookActions({ bookId, isPublished }: { bookId: string; isPublished: boolean }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const handleTogglePublish = async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/books/${bookId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPublished: !isPublished }),
      })
      if (res.ok) {
        toast.success(isPublished ? 'تم إخفاء الكتاب' : 'تم نشر الكتاب')
        router.refresh()
      } else {
        toast.error('حدث خطأ')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('هل أنت متأكد من رغبتك في حذف هذا الكتاب نهائياً؟')) return
    setLoading(true)
    try {
      const res = await fetch(`/api/books/${bookId}`, { method: 'DELETE' })
      if (res.ok) {
        toast.success('تم حذف الكتاب بنجاح')
        router.refresh()
      } else {
        toast.error('فشل حذف الكتاب')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex items-center justify-center gap-2">
<Link
        href={`/admin/books/${bookId}/edit`}
        className="p-1.5 rounded-lg bg-black/[0.04] hover:bg-black/[0.06] text-primary text-xs"
        title="تعديل الكتاب"
      >
<Pencil className="w-8 h-8" strokeWidth={1.5} />
</Link>
<button
        onClick={handleTogglePublish}
        disabled={loading}
        className="p-1.5 rounded-lg bg-black/[0.04] hover:bg-black/[0.06] text-xs"
        title={isPublished ? 'إخفاء من المتجر' : 'نشر في المتجر'}
      >
        {isPublished ? (<EyeOff className="w-4 h-4" strokeWidth={1.75} />) : (<Eye className="w-4 h-4" strokeWidth={1.75} />)}
      </button>
<button
        onClick={handleDelete}
        disabled={loading}
        className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-xs" style={{ color: 'var(--danger)' }}
        title="حذف الكتاب"
      >
<Trash2 className="w-4 h-4" strokeWidth={1.75} />
</button>
</div>
  )
}

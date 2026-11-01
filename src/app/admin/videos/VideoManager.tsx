'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

interface Video {
  id: string
  title: string
  description: string | null
  youtubeUrl: string | null
  videoFile: string | null
  duration: string | null
  bookId: string | null
  isVisible: boolean
  book?: { id: string; title: string } | null
}

interface BookOption {
  id: string
  title: string
}

export default function VideoManager({ initialVideos, books }: { initialVideos: Video[]; books: BookOption[] }) {
  const router = useRouter()
  const [videos, setVideos] = useState(initialVideos)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [youtubeUrl, setYoutubeUrl] = useState('')
  const [duration, setDuration] = useState('')
  const [bookId, setBookId] = useState('')
  const [loading, setLoading] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title) {
      toast.error('عنوان الفيديو مطلوب')
      return
    }

    setLoading(true)
    try {
      const endpoint = editingId ? `/api/videos/${editingId}` : '/api/videos'
      const method = editingId ? 'PUT' : 'POST'

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, youtubeUrl, duration, bookId: bookId || null }),
      })

      const data = await res.json()
      if (data.success) {
        toast.success(editingId ? 'تم تحديث الفيديو' : 'تم إضافة الفيديو بنجاح')
        setTitle('')
        setDescription('')
        setYoutubeUrl('')
        setDuration('')
        setBookId('')
        setEditingId(null)
        router.refresh()
      } else {
        toast.error(data.error || 'حدث خطأ')
      }
    } catch {
      toast.error('فشلت العملية')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا الفيديو؟')) return
    try {
      const res = await fetch(`/api/videos/${id}`, { method: 'DELETE' })
      if (res.ok) {
        toast.success('تم حذف الفيديو')
        setVideos(videos.filter(v => v.id !== id))
        router.refresh()
      }
    } catch {
      toast.error('فشل حذف الفيديو')
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Form */}
      <form onSubmit={handleSubmit} className="glass p-6 rounded-3xl border border-white/5 space-y-4 h-fit">
        <h2 className="text-sm font-bold text-white mb-2">
          {editingId ? 'تعديل الفيديو' : 'إضافة فيديو شرح جديد'}
        </h2>

        <div>
          <label className="block text-xs font-semibold text-gray-300 mb-1">عنوان الفيديو *</label>
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            required
            className="input-dark text-xs w-full"
            placeholder="مثال: ملخص كتاب أرض زيكولا في 10 دقائق"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-300 mb-1">رابط يوتيوب</label>
          <input
            type="url"
            value={youtubeUrl}
            onChange={e => setYoutubeUrl(e.target.value)}
            className="input-dark text-xs w-full"
            placeholder="https://www.youtube.com/watch?v=..."
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-300 mb-1">الكتاب المرتبط</label>
          <select
            value={bookId}
            onChange={e => setBookId(e.target.value)}
            className="input-dark text-xs w-full bg-dark-50"
          >
            <option value="">بدون ربط بكتاب محدد</option>
            {books.map(b => (
              <option key={b.id} value={b.id}>{b.title}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-300 mb-1">المدة (اختياري)</label>
          <input
            type="text"
            value={duration}
            onChange={e => setDuration(e.target.value)}
            className="input-dark text-xs w-full"
            placeholder="مثال: 12:45"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-300 mb-1">الوصف</label>
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            rows={3}
            className="input-dark text-xs w-full"
            placeholder="اكتب نبذة عن الفيديو..."
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-primary text-xs px-5 py-2.5 rounded-xl font-bold w-full shadow-purple"
        >
          {loading ? 'جاري الحفظ...' : editingId ? 'تحديث الفيديو' : 'إضافة الفيديو'}
        </button>
      </form>

      {/* Videos List */}
      <div className="lg:col-span-2 space-y-3">
        {videos.length === 0 ? (
          <div className="glass p-12 rounded-3xl border border-white/5 text-center text-xs text-gray-400">
            لا توجد فيديوهات بعد. أضف أول فيديو من النموذج.
          </div>
        ) : (
          videos.map(v => (
            <div key={v.id} className="glass p-4 rounded-2xl border border-white/5 flex items-center justify-between gap-4">
              <div>
                <h3 className="font-bold text-white text-xs mb-1">{v.title}</h3>
                {v.book && <span className="text-[11px] text-primary-400 block">مرتبط بكتاب: {v.book.title}</span>}
                {v.duration && <span className="text-[10px] text-gray-500">المدة: {v.duration}</span>}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleDelete(v.id)}
                  className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

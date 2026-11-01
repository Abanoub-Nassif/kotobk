'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import toast from 'react-hot-toast'

interface Category {
  id: string
  name: string
  slug: string
  description: string | null
  image: string | null
  icon: string | null
  order: number
  _count?: { books: number }
}

export default function CategoryManager({ initialCategories }: { initialCategories: Category[] }) {
  const router = useRouter()
  const [categories, setCategories] = useState(initialCategories)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [icon, setIcon] = useState('📚')
  const [order, setOrder] = useState(0)
  const [imageUrl, setImageUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const formData = new FormData()
    formData.append('file', file)
    formData.append('type', 'categories')

    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData })
      const data = await res.json()
      if (data.success) {
        setImageUrl(data.data.url)
        toast.success('تم رفع صورة التصنيف')
      }
    } catch {
      toast.error('فشل رفع الصورة')
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name) {
      toast.error('اسم التصنيف مطلوب')
      return
    }

    setLoading(true)
    try {
      const endpoint = editingId ? `/api/categories/${editingId}` : '/api/categories'
      const method = editingId ? 'PUT' : 'POST'

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description, icon, order, image: imageUrl }),
      })

      const data = await res.json()
      if (data.success) {
        toast.success(editingId ? 'تم تحديث التصنيف' : 'تم إضافة التصنيف')
        setName('')
        setDescription('')
        setIcon('📚')
        setOrder(0)
        setImageUrl('')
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

  const handleEdit = (cat: Category) => {
    setEditingId(cat.id)
    setName(cat.name)
    setDescription(cat.description || '')
    setIcon(cat.icon || '📚')
    setOrder(cat.order)
    setImageUrl(cat.image || '')
  }

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا التصنيف؟')) return
    try {
      const res = await fetch(`/api/categories/${id}`, { method: 'DELETE' })
      if (res.ok) {
        toast.success('تم حذف التصنيف')
        setCategories(categories.filter(c => c.id !== id))
        router.refresh()
      }
    } catch {
      toast.error('فشل حذف التصنيف')
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Form */}
      <form onSubmit={handleSubmit} className="glass p-6 rounded-3xl border border-white/5 space-y-4 h-fit">
        <h2 className="text-sm font-bold text-white mb-2">
          {editingId ? 'تعديل التصنيف' : 'إضافة تصنيف جديد'}
        </h2>

        <div>
          <label className="block text-xs font-semibold text-gray-300 mb-1">اسم التصنيف *</label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            required
            className="input-dark text-xs w-full"
            placeholder="مثال: رعب، خيال علمي..."
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-300 mb-1">الأيقونة (رمز تعبيري)</label>
          <input
            type="text"
            value={icon}
            onChange={e => setIcon(e.target.value)}
            className="input-dark text-xs w-full"
            placeholder="مثال: 👻، 🚀، 🔍"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-300 mb-1">ترتيب الظهور</label>
          <input
            type="number"
            value={order}
            onChange={e => setOrder(parseInt(e.target.value) || 0)}
            className="input-dark text-xs w-full"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-300 mb-1">الوصف</label>
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            rows={2}
            className="input-dark text-xs w-full"
            placeholder="وصف مختصر للكتب في هذا التصنيف..."
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-300 mb-1">صورة التصنيف</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleUploadImage}
            className="text-xs text-gray-400 file:py-1 file:px-2 file:rounded file:border-0 file:text-[11px] file:bg-primary/20 file:text-primary-300"
          />
        </div>

        <div className="flex gap-2 pt-2">
          {editingId && (
            <button
              type="button"
              onClick={() => { setEditingId(null); setName(''); setImageUrl(''); }}
              className="btn-secondary text-xs px-4 py-2 rounded-xl"
            >
              إلغاء
            </button>
          )}
          <button
            type="submit"
            disabled={loading}
            className="btn-primary text-xs px-5 py-2.5 rounded-xl font-bold flex-1 shadow-purple"
          >
            {loading ? 'جاري الحفظ...' : editingId ? 'تحديث التصنيف' : 'إضافة التصنيف'}
          </button>
        </div>
      </form>

      {/* List */}
      <div className="lg:col-span-2 space-y-3">
        {categories.length === 0 ? (
          <div className="glass p-12 rounded-3xl border border-white/5 text-center text-xs text-gray-400">
            لا توجد تصنيفات بعد. أضف أول تصنيف من النموذج.
          </div>
        ) : (
          categories.map(cat => (
            <div
              key={cat.id}
              className="glass p-4 rounded-2xl border border-white/5 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{cat.icon || '📂'}</span>
                <div>
                  <h3 className="font-bold text-white text-xs">{cat.name}</h3>
                  <span className="text-[11px] text-gray-500">
                    الترتيب: {cat.order} | الكتب: {cat._count?.books || 0}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleEdit(cat)}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-primary-300 text-xs"
                >
                  ✏️
                </button>
                <button
                  onClick={() => handleDelete(cat.id)}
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

'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import toast from 'react-hot-toast'

interface Category {
  id: string
  name: string
}

interface BookFormProps {
  categories: Category[]
  initialData?: any
}

export default function BookForm({ categories, initialData }: BookFormProps) {
  const router = useRouter()
  const isEditing = Boolean(initialData)

  const [title, setTitle] = useState(initialData?.title || '')
  const [author, setAuthor] = useState(initialData?.author || '')
  const [description, setDescription] = useState(initialData?.description || '')
  const [categoryId, setCategoryId] = useState(initialData?.categoryId || '')
  const [price, setPrice] = useState(initialData?.price || 0)
  const [isFree, setIsFree] = useState(initialData ? initialData.isFree : true)
  const [allowDownload, setAllowDownload] = useState(initialData ? initialData.allowDownload : false)
  const [isPublished, setIsPublished] = useState(initialData ? initialData.isPublished : true)
  const [isFeatured, setIsFeatured] = useState(initialData ? initialData.isFeatured : false)
  const [pages, setPages] = useState(initialData?.pages || '')
  const [language, setLanguage] = useState(initialData?.language || 'ar')

  const [coverUrl, setCoverUrl] = useState(initialData?.cover || '')
  const [pdfUrl, setPdfUrl] = useState(initialData?.pdfFile || '')

  const [uploadingCover, setUploadingCover] = useState(false)
  const [uploadingPdf, setUploadingPdf] = useState(false)
  const [saving, setSaving] = useState(false)

  const handleUploadCover = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploadingCover(true)
    const formData = new FormData()
    formData.append('file', file)
    formData.append('type', 'covers')

    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData })
      const data = await res.json()
      if (data.success) {
        setCoverUrl(data.data.url)
        toast.success('تم رفع الغلاف بنجاح')
      } else {
        toast.error(data.error || 'فشل رفع الغلاف')
      }
    } catch {
      toast.error('حدث خطأ أثناء رفع الغلاف')
    } finally {
      setUploadingCover(false)
    }
  }

  const handleUploadPdf = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploadingPdf(true)
    const formData = new FormData()
    formData.append('file', file)
    formData.append('type', 'books')

    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData })
      const data = await res.json()
      if (data.success) {
        setPdfUrl(data.data.url)
        toast.success('تم رفع ملف الـ PDF بنجاح')
      } else {
        toast.error(data.error || 'فشل رفع الـ PDF')
      }
    } catch {
      toast.error('حدث خطأ أثناء رفع الـ PDF')
    } finally {
      setUploadingPdf(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title || !author) {
      toast.error('اسم الكتاب واسم المؤلف مطلوبان')
      return
    }

    setSaving(true)
    try {
      const endpoint = isEditing ? `/api/books/${initialData.id}` : '/api/books'
      const method = isEditing ? 'PUT' : 'POST'

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          author,
          description,
          categoryId,
          price: isFree ? 0 : parseFloat(String(price)) || 0,
          isFree,
          allowDownload,
          isPublished,
          isFeatured,
          pages: pages ? parseInt(String(pages)) : null,
          language,
          cover: coverUrl,
          pdfFile: pdfUrl,
        }),
      })

      const data = await res.json()
      if (data.success) {
        toast.success(isEditing ? 'تم تحديث الكتاب بنجاح' : 'تمت إضافة الكتاب بنجاح!')
        router.push('/admin/books')
        router.refresh()
      } else {
        toast.error(data.error || 'فشلت العملية')
      }
    } catch {
      toast.error('حدث خطأ أثناء حفظ الكتاب')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Left Column: Basic Details */}
        <div className="glass p-6 rounded-3xl border border-white/5 space-y-4">
          <h2 className="text-sm font-bold text-white mb-2">بيانات الكتاب الأساسية</h2>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">اسم الكتاب *</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              required
              className="input-dark text-sm w-full"
              placeholder="مثال: قواعد العشق الأربعون"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">اسم المؤلف *</label>
            <input
              type="text"
              value={author}
              onChange={e => setAuthor(e.target.value)}
              required
              className="input-dark text-sm w-full"
              placeholder="مثال: إليف شافاق"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">التصنيف</label>
            <select
              value={categoryId}
              onChange={e => setCategoryId(e.target.value)}
              className="input-dark text-sm w-full bg-dark-50"
            >
              <option value="">بدون تصنيف</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">وصف الكتاب</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={4}
              className="input-dark text-sm w-full"
              placeholder="اكتب نبذة شيقة عن أحداث أو محتوى الكتاب..."
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">عدد الصفحات</label>
              <input
                type="number"
                value={pages}
                onChange={e => setPages(e.target.value)}
                className="input-dark text-sm w-full"
                placeholder="مثال: 320"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">اللغة</label>
              <select
                value={language}
                onChange={e => setLanguage(e.target.value)}
                className="input-dark text-sm w-full bg-dark-50"
              >
                <option value="ar">العربية</option>
                <option value="en">الإنجليزية</option>
              </select>
            </div>
          </div>
        </div>

        {/* Right Column: Uploads & Pricing */}
        <div className="space-y-6">
          {/* File Uploads */}
          <div className="glass p-6 rounded-3xl border border-white/5 space-y-4">
            <h2 className="text-sm font-bold text-white mb-2">الملفات والغلاف</h2>

            {/* Cover Upload */}
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">صورة الغلاف</label>
              <div className="flex items-center gap-4">
                {coverUrl && (
                  <div className="relative w-16 h-20 rounded-lg overflow-hidden glass shrink-0">
                    <Image src={coverUrl} alt="Cover" fill className="object-cover" />
                  </div>
                )}
                <div className="flex-1">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleUploadCover}
                    disabled={uploadingCover}
                    className="text-xs text-gray-400 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-primary/20 file:text-primary-300 hover:file:bg-primary/30"
                  />
                  {uploadingCover && <p className="text-[10px] text-primary-300 mt-1 animate-pulse">جاري رفع الغلاف...</p>}
                </div>
              </div>
            </div>

            {/* PDF Upload */}
            <div className="pt-2 border-t border-white/5">
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">ملف الـ PDF *</label>
              <div className="flex items-center gap-4">
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={handleUploadPdf}
                  disabled={uploadingPdf}
                  className="text-xs text-gray-400 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-600/20 file:text-emerald-300 hover:file:bg-emerald-600/30"
                />
              </div>
              {uploadingPdf && <p className="text-[10px] text-emerald-400 mt-1 animate-pulse">جاري رفع وحفظ ملف الـ PDF...</p>}
              {pdfUrl && <p className="text-[10px] text-emerald-400 mt-1">✓ تم رفع ملف الـ PDF بنجاح وجاهز للقراءة</p>}
            </div>
          </div>

          {/* Pricing & Permissions */}
          <div className="glass p-6 rounded-3xl border border-white/5 space-y-4">
            <h2 className="text-sm font-bold text-white mb-2">التسعير والصلاحيات</h2>

            {/* Free or Paid */}
            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 cursor-pointer text-xs text-gray-300">
                <input
                  type="radio"
                  name="pricing"
                  checked={isFree}
                  onChange={() => setIsFree(true)}
                  className="text-primary focus:ring-0"
                />
                <span>كتاب مجاني 🎁</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer text-xs text-gray-300">
                <input
                  type="radio"
                  name="pricing"
                  checked={!isFree}
                  onChange={() => setIsFree(false)}
                  className="text-primary focus:ring-0"
                />
                <span>كتاب مدفوع 💎</span>
              </label>
            </div>

            {!isFree && (
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1.5">السعر (بالجنيه المصري EGP)</label>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  value={price}
                  onChange={e => setPrice(e.target.value)}
                  className="input-dark text-sm w-full"
                  placeholder="50.00"
                />
              </div>
            )}

            {/* Checkboxes */}
            <div className="space-y-2 pt-2 border-t border-white/5">
              <label className="flex items-center gap-2 text-xs text-gray-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={allowDownload}
                  onChange={e => setAllowDownload(e.target.checked)}
                  className="rounded text-primary focus:ring-0"
                />
                <span>السماح بتحميل الـ PDF (إذا تم إلغاؤه ستتاح القراءة داخل الموقع فقط)</span>
              </label>

              <label className="flex items-center gap-2 text-xs text-gray-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={e => setIsPublished(e.target.checked)}
                  className="rounded text-primary focus:ring-0"
                />
                <span>نشر الكتاب فوراً في المتجر (متاح للجميع)</span>
              </label>

              <label className="flex items-center gap-2 text-xs text-gray-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={e => setIsFeatured(e.target.checked)}
                  className="rounded text-primary focus:ring-0"
                />
                <span>إظهار في قسم الكتب المميزة في الصفحة الرئيسية</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Submit Button */}
      <div className="flex justify-end gap-3 pt-4 border-t border-white/5">
        <button
          type="button"
          onClick={() => router.back()}
          className="btn-secondary text-xs px-6 py-3 rounded-xl"
        >
          إلغاء
        </button>

        <button
          type="submit"
          disabled={saving || uploadingPdf || uploadingCover}
          className="btn-primary text-xs px-8 py-3 rounded-xl font-bold shadow-purple disabled:opacity-50"
        >
          {saving ? 'جاري الحفظ...' : isEditing ? 'تحديث بيانات الكتاب' : 'حفظ ونشر الكتاب'}
        </button>
      </div>
    </form>
  )
}

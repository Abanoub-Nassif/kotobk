'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { UploadButton } from '@/lib/uploadthing'
import ImageWithFallback from '@/components/ImageWithFallback'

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
  const [bookFileType, setBookFileType] = useState<'pdf' | 'image'>(
    /\.(avif|gif|jpe?g|png|webp|bmp)(?:$|[?#])/i.test(initialData?.pdfFile || '') ? 'image' : 'pdf'
  )

  const [saving, setSaving] = useState(false)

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
          categoryId: categoryId || null,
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
                    <ImageWithFallback
                      src={coverUrl}
                      alt="غلاف الكتاب"
                      className="object-cover"
                      fallback={<span className="text-2xl">📘</span>}
                    />
                  </div>
                )}
                <div className="flex-1">
                  <UploadButton
                    endpoint="coverUploader"
                    onClientUploadComplete={(res) => {
                      if (res && res[0]) {
                        setCoverUrl(res[0].url);
                        toast.success('تم رفع الغلاف بنجاح سحابياً');
                      }
                    }}
                    onUploadError={(error: Error) => {
                      toast.error(`حدث خطأ أثناء رفع الغلاف: ${error.message}`);
                    }}
                  />
                </div>
              </div>
            </div>

            {/* PDF Upload */}
            <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1.5">ملف القراءة *</label>
              <div className="flex flex-col gap-2">
                <select value={bookFileType} onChange={e => setBookFileType(e.target.value as 'pdf' | 'image')} className="input-dark text-sm w-full bg-dark-50">
                  <option value="pdf">ملف PDF</option>
                  <option value="image">صورة للقراءة</option>
                </select>
                <UploadButton
                  endpoint={bookFileType === 'pdf' ? 'pdfUploader' : 'bookImageUploader'}
                  onClientUploadComplete={(res) => {
                    if (res && res[0]) {
                      setPdfUrl(bookFileType === 'image' ? `${res[0].url}#image` : res[0].url);
                      toast.success(bookFileType === 'pdf' ? 'تم رفع ملف الـ PDF بنجاح سحابياً' : 'تم رفع صورة الكتاب بنجاح');
                    }
                  }}
                  onUploadError={(error: Error) => {
                    toast.error(`حدث خطأ أثناء رفع الملف: ${error.message}`);
                  }}
                />
                {pdfUrl && (
                  <p className="text-xs text-green-400 font-medium truncate mt-1">
                    ✓ تم تجهيز رابط الملف بنجاح
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Pricing & Permissions */}
          <div className="glass p-6 rounded-3xl border border-white/5 space-y-4">
            <h2 className="text-sm font-bold text-white mb-2">التسعير والصلاحيات</h2>

            <div className="flex items-center gap-6 p-1 bg-dark-100 rounded-xl border border-white/5 w-fit">
              <button
                type="button"
                onClick={() => setIsFree(true)}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  isFree ? 'bg-primary text-white shadow-lg' : 'text-gray-400 hover:text-white'
                }`}
              >
                كتاب مجاني 🎁
              </button>
              <button
                type="button"
                onClick={() => setIsFree(false)}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  !isFree ? 'bg-primary text-white shadow-lg' : 'text-gray-400 hover:text-white'
                }`}
              >
                كتاب مدفوع 💎
              </button>
            </div>

            {!isFree && (
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1.5">سعر الكتاب ($)</label>
                <input
                  type="number"
                  step="0.01"
                  value={price}
                  onChange={e => setPrice(e.target.value)}
                  required={!isFree}
                  className="input-dark text-sm w-full"
                  placeholder="0.00"
                />
              </div>
            )}

            <div className="space-y-3 pt-2">
              <label className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={allowDownload}
                  onChange={e => setAllowDownload(e.target.checked)}
                  className="checkbox-dark"
                />
                <span className="text-xs text-gray-300 group-hover:text-white transition-colors">
                  السماح بتحميل الـ PDF (إذا تم إلغاؤه ستتاح القراءة أونلاين فقط)
                </span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={e => setIsPublished(e.target.checked)}
                  className="checkbox-dark"
                />
                <span className="text-xs text-gray-300 group-hover:text-white transition-colors">
                  نشر الكتاب مباشرة فور الحفظ
                </span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={e => setIsFeatured(e.target.checked)}
                  className="checkbox-dark"
                />
                <span className="text-xs text-gray-300 group-hover:text-white transition-colors">
                  تمييز الكتاب (بالمعروضة الرئيسية) ⭐
                </span>
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full btn-primary py-3 rounded-2xl font-bold text-sm shadow-xl disabled:opacity-50"
          >
            {saving ? 'جاري الحفظ...' : isEditing ? 'تحديث بيانات الكتاب' : 'حفظ ونشر الكتاب الجديد'}
          </button>
        </div>

      </div>
    </form>
  )
}

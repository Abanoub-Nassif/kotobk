'use client'

import { useRef, useState } from 'react'
import toast from 'react-hot-toast'

type UploadPurpose = 'cover' | 'category' | 'book-pdf' | 'book-image'

interface StorageUploadButtonProps {
  purpose: UploadPurpose
  onUploadComplete: (fileUrl: string) => void
  label?: string
}

export default function StorageUploadButton({ purpose, onUploadComplete, label = 'اختيار ملف' }: StorageUploadButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)

  const handleFile = async (file?: File) => {
    if (!file) return
    setUploading(true)
    try {
      const signedResponse = await fetch('/api/upload/presign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ purpose, contentType: file.type, size: file.size }),
      })
      const signedData = await signedResponse.json()
      if (!signedResponse.ok || !signedData.success) {
        throw new Error(signedData.error || 'تعذر تجهيز رفع الملف')
      }

      const body = new FormData()
      body.append('cacheControl', '3600')
      body.append('', file)
      const uploadResponse = await fetch(signedData.signedUrl, {
        method: 'PUT',
        headers: { 'x-upsert': 'false' },
        body,
      })
      if (!uploadResponse.ok) throw new Error('فشل Supabase في حفظ الملف')

      onUploadComplete(signedData.fileUrl)
      toast.success('تم رفع الملف بنجاح')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'فشل رفع الملف')
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  const accept = purpose === 'book-pdf'
    ? 'application/pdf,.pdf'
    : 'image/jpeg,image/png,image/webp,image/gif,.jpg,.jpeg,.png,.webp,.gif'

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        disabled={uploading}
        onChange={event => void handleFile(event.target.files?.[0])}
      />
      <button
        type="button"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className="rounded-lg border border-primary/30 bg-primary/10 px-4 py-2 text-xs font-semibold text-primary-200 transition-colors hover:bg-primary/20 disabled:cursor-wait disabled:opacity-60"
      >
        {uploading ? 'جاري الرفع...' : label}
      </button>
    </>
  )
}

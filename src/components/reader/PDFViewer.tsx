'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { ArrowLeft, Download, Maximize2, Minimize2, ExternalLink } from 'lucide-react'

interface PDFViewerProps {
  bookId: string
  title: string
  author: string
  pdfUrl: string
  initialPage?: number
  totalPages?: number
  allowDownload?: boolean
}

export default function PDFViewer({
  bookId,
  title,
  author,
  pdfUrl,
  initialPage = 1,
  totalPages = 1,
  allowDownload = false,
}: PDFViewerProps) {
  const [currentPage, setCurrentPage] = useState(initialPage)
  const [isFullScreen, setIsFullScreen] = useState(false)
  const [jumpPage, setJumpPage] = useState(String(initialPage))
  const [savingProgress, setSavingProgress] = useState(false)
  const isImage = pdfUrl.endsWith('#image') || /\.(avif|gif|jpe?g|png|webp|bmp)(?:$|[?#])/i.test(pdfUrl)

  // Save reading progress on unmount or page change
  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        setSavingProgress(true)
        await fetch('/api/reading-history', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ bookId, currentPage }),
        })
      } catch (err) {
        console.error('Failed to save reading progress', err)
      } finally {
        setSavingProgress(false)
      }
    }, 1500)

    return () => clearTimeout(timer)
  }, [currentPage, bookId])

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(prev => prev - 1)
      setJumpPage(String(currentPage - 1))
    }
  }

  const handleNextPage = () => {
    setCurrentPage(prev => prev + 1)
    setJumpPage(String(currentPage + 1))
  }

  const handleJump = (e: React.FormEvent) => {
    e.preventDefault()
    const pageNum = parseInt(jumpPage)
    if (!isNaN(pageNum) && pageNum >= 1) {
      setCurrentPage(pageNum)
    }
  }

  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullScreen(true)).catch(() => {})
    } else {
      document.exitFullscreen().then(() => setIsFullScreen(false)).catch(() => {})
    }
  }

  // Construct PDF URL with parameters for native embedding viewer
  const fileUrl = `/api/books/${bookId}/file`
  const viewerUrl = `${fileUrl}#page=${currentPage}`

  return (
    <div className={`flex flex-col bg-dark-400 text-ink select-none ${isFullScreen ? 'fixed inset-0 z-50 h-screen' : 'min-h-[85vh] rounded-2xl overflow-hidden border border-primary/20 shadow-purple-lg'}`}>

      {/* Top Controls Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-dark-50/90 backdrop-blur-md border-b border-primary/20">
<div className="flex items-center gap-3">
<Link
            href={`/books/${bookId}`}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black/[0.04] hover:bg-black/[0.06] text-ink-muted text-xs transition-colors"
          >
<ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
<span>عودة للكتاب</span>
</Link>
<div>
<h1 className="text-sm font-bold text-ink line-clamp-1">{title}</h1>
<p className="text-xs text-primary line-clamp-1">{author}</p>
</div>
</div>

        {/* Page navigation */}
        {!isImage && <div className="flex items-center gap-2">
<button
            onClick={handlePrevPage}
            disabled={currentPage <= 1}
            className="px-2.5 py-1.5 rounded-lg bg-primary/20 hover:bg-primary/30 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-bold text-primary transition-colors"
            title="الصفحة السابقة"
          >
            السابق
          </button>
<form onSubmit={handleJump} className="flex items-center gap-1">
<span className="text-xs text-ink-muted">صفحة</span>
<input
              type="number"
              min="1"
              value={jumpPage}
              onChange={e => setJumpPage(e.target.value)}
              className="w-14 text-center px-1 py-1 rounded bg-dark border border-primary/30 text-xs text-ink focus:outline-none focus:border-primary"
            />
</form>
<button
            onClick={handleNextPage}
            className="px-2.5 py-1.5 rounded-lg bg-primary/20 hover:bg-primary/30 text-xs font-bold text-primary transition-colors"
            title="الصفحة التالية"
          >
            التالي
          </button>
</div>}

        {/* Screen Controls */}
        <div className="flex items-center gap-2">
<button
            onClick={toggleFullScreen}
            aria-label={isFullScreen ? "خروج من وضع ملء الشاشة" : "ملء الشاشة"}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-black/[0.08] bg-black/[0.03] text-ink-muted transition-colors hover:bg-black/[0.06] hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            title={isFullScreen ? "خروج من وضع ملء الشاشة" : "ملء الشاشة"}
          >
            {isFullScreen ? (<Minimize2 className="h-[18px] w-[18px]" strokeWidth={1.75} />) : (<Maximize2 className="h-[18px] w-[18px]" strokeWidth={1.75} />)}
          </button>

          <a
            href={fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-black/[0.08] bg-black/[0.03] px-3 text-[13px] font-semibold text-ink-muted transition-colors hover:bg-black/[0.06] hover:text-ink"
            title="افتح الملف في تاب جديد"
          >
            <ExternalLink className="h-[18px] w-[18px]" strokeWidth={1.75} />
            <span>فتح في تاب جديد</span>
          </a>

          {allowDownload && (
            <a
              href={fileUrl}
              download
              className="px-3 py-1.5 rounded-lg bg-emerald-600/30 text-emerald-300 hover:bg-emerald-600/40 text-xs font-semibold flex items-center gap-1"
            >
<Download className="w-4 h-4" strokeWidth={1.75} />
<span>تحميل</span>
</a>
          )}

          {savingProgress && (
            <span className="text-[10px] text-ink-muted animate-pulse">جاري الحفظ...</span>
          )}
        </div>
</div>

      {/* Embedded PDF iframe / object */}
      <div className="flex-1 w-full h-full min-h-[75vh] bg-dark-100 relative flex items-center justify-center">
        {isImage ? (
          <img src={fileUrl} alt={title} className="max-h-[85vh] max-w-full object-contain" />
        ) : (
          <>
            <iframe src={viewerUrl} className="w-full h-full min-h-[75vh] border-0" title={title} />
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-lg border border-white/15 bg-[rgba(9,18,30,0.72)] px-3 py-2 text-[12px] text-white backdrop-blur-sm">
              لو الملف مش ظاهر،{' '}
              <a href={fileUrl} target="_blank" rel="noopener noreferrer" className="font-bold underline">
                افتحه في تاب جديد
              </a>
            </div>
          </>
        )}
      </div>

      {/* Bottom Info Bar */}
      <div className="px-4 py-2 bg-dark-50/80 border-t border-black/[0.06] flex items-center justify-between text-xs text-ink-muted">
<div>
<span>موقع «كتبك» للقراءة المباشرة</span>
</div>
<div className="flex items-center gap-4">
<span>يتم حفظ تقدمك تلقائياً للعودة لاحقاً</span>
</div>
</div>
</div>
  )
}

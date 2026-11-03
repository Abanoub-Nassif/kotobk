'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'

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
  const [zoom, setZoom] = useState(100)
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
  const viewerUrl = `${pdfUrl.split('#')[0]}#page=${currentPage}&zoom=${zoom}`

  return (
    <div className={`flex flex-col bg-dark-400 text-white select-none ${isFullScreen ? 'fixed inset-0 z-50 h-screen' : 'min-h-[85vh] rounded-2xl overflow-hidden border border-primary/20 shadow-purple-lg'}`}>
      
      {/* Top Controls Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-dark-50/90 backdrop-blur-md border-b border-primary/20">
        <div className="flex items-center gap-3">
          <Link
            href={`/books/${bookId}`}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 text-xs transition-colors"
          >
            <span>←</span>
            <span>عودة للكتاب</span>
          </Link>

          <div>
            <h1 className="text-sm font-bold text-white line-clamp-1">{title}</h1>
            <p className="text-xs text-primary-300 line-clamp-1">{author}</p>
          </div>
        </div>

        {/* Page navigation */}
        {!isImage && <div className="flex items-center gap-2">
          <button
            onClick={handlePrevPage}
            disabled={currentPage <= 1}
            className="px-2.5 py-1.5 rounded-lg bg-primary/20 hover:bg-primary/30 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-bold text-primary-200 transition-colors"
            title="الصفحة السابقة"
          >
            السابق
          </button>

          <form onSubmit={handleJump} className="flex items-center gap-1">
            <span className="text-xs text-gray-400">صفحة</span>
            <input
              type="number"
              min="1"
              value={jumpPage}
              onChange={e => setJumpPage(e.target.value)}
              className="w-14 text-center px-1 py-1 rounded bg-dark border border-primary/30 text-xs text-white focus:outline-none focus:border-primary"
            />
          </form>

          <button
            onClick={handleNextPage}
            className="px-2.5 py-1.5 rounded-lg bg-primary/20 hover:bg-primary/30 text-xs font-bold text-primary-200 transition-colors"
            title="الصفحة التالية"
          >
            التالي
          </button>
        </div>}

        {/* Zoom & Screen Controls */}
        <div className="flex items-center gap-2">
          {!isImage && <div className="flex items-center gap-1 bg-white/5 rounded-lg px-2 py-1">
            <button
              onClick={() => setZoom(prev => Math.max(50, prev - 15))}
              className="text-gray-300 hover:text-white px-1.5 py-0.5 text-xs font-bold"
              title="تصغير"
            >
              -
            </button>
            <span className="text-xs text-gray-300 w-10 text-center">{zoom}%</span>
            <button
              onClick={() => setZoom(prev => Math.min(200, prev + 15))}
              className="text-gray-300 hover:text-white px-1.5 py-0.5 text-xs font-bold"
              title="تكبير"
            >
              +
            </button>
          </div>}

          <button
            onClick={toggleFullScreen}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 text-xs"
            title={isFullScreen ? "خروج من وضع ملء الشاشة" : "ملء الشاشة"}
          >
            {isFullScreen ? '🗗' : '⛶'}
          </button>

          {allowDownload && (
            <a
              href={pdfUrl}
              download
              className="px-3 py-1.5 rounded-lg bg-emerald-600/30 text-emerald-300 hover:bg-emerald-600/40 text-xs font-semibold flex items-center gap-1"
            >
              <span>📥</span>
              <span>تحميل</span>
            </a>
          )}

          {savingProgress && (
            <span className="text-[10px] text-gray-400 animate-pulse">جاري الحفظ...</span>
          )}
        </div>
      </div>

      {/* Embedded PDF iframe / object */}
      <div className="flex-1 w-full h-full min-h-[75vh] bg-[#12121A] relative flex items-center justify-center">
        {isImage ? (
          <img src={pdfUrl} alt={title} className="max-h-[85vh] max-w-full object-contain" />
        ) : (
          <>
            <iframe src={viewerUrl} className="w-full h-full min-h-[75vh] border-0" title={title} />
            <a href={pdfUrl} target="_blank" rel="noreferrer" className="absolute bottom-3 left-3 rounded-lg bg-dark-50/90 px-3 py-2 text-xs text-white shadow-lg hover:bg-primary">
              فتح ملف PDF في نافذة جديدة
            </a>
          </>
        )}
      </div>

      {/* Bottom Info Bar */}
      <div className="px-4 py-2 bg-dark-50/80 border-t border-white/5 flex items-center justify-between text-xs text-gray-400">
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

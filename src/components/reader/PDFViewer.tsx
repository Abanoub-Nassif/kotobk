'use client'

import React, { useState, useEffect, useRef } from 'react'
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
  const fileUrl = `/api/books/${bookId}/file`
  const isImage = pdfUrl.endsWith('#image') || /\.(avif|gif|jpe?g|png|webp|bmp)(?:$|[?#])/i.test(pdfUrl)

  // عارض PDF مبني على pdf.js: بيرندر الصفحة على canvas، فبيشتغل على الموبايل كمان
  // (كروم أندرويد مش بيعرض PDF جوه iframe أصلًا)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const docRef = useRef<any>(null)
  const [numPages, setNumPages] = useState(totalPages)
  const [pdfLoading, setPdfLoading] = useState(!isImage)
  const [pdfError, setPdfError] = useState(false)

  useEffect(() => {
    if (isImage) return
    let cancelled = false
    ;(async () => {
      try {
        const pdfjs: any = await import('pdfjs-dist/build/pdf')
        pdfjs.GlobalWorkerOptions.workerSrc = new URL(
          'pdfjs-dist/build/pdf.worker.min.js',
          import.meta.url
        ).toString()
        const doc = await pdfjs.getDocument({
          url: fileUrl,
          withCredentials: true,
          // من غير ملفات الـCMap والخطوط القياسية، pdf.js بيرسم العربي بحروف مقلوبة
          cMapUrl: `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjs.version}/cmaps/`,
          cMapPacked: true,
          standardFontDataUrl: `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjs.version}/standard_fonts/`,
        }).promise
        if (cancelled) {
          doc.destroy?.()
          return
        }
        docRef.current = doc
        setNumPages(doc.numPages || totalPages)
        setPdfLoading(false)
      } catch {
        if (!cancelled) {
          setPdfError(true)
          setPdfLoading(false)
        }
      }
    })()
    return () => {
      cancelled = true
      docRef.current?.destroy?.()
      docRef.current = null
    }
  }, [fileUrl, isImage, totalPages])

  useEffect(() => {
    if (isImage || pdfLoading || pdfError) return
    const doc = docRef.current
    const canvas = canvasRef.current
    if (!doc || !canvas) return
    let cancelled = false
    ;(async () => {
      try {
        const pageNumber = Math.min(Math.max(currentPage, 1), doc.numPages)
        const page = await doc.getPage(pageNumber)
        if (cancelled) return
        const parentWidth = canvas.parentElement?.clientWidth || 900
        const base = page.getViewport({ scale: 1 })
        const fit = Math.min(2, Math.max(0.4, (parentWidth - 8) / base.width))
        const ratio = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1
        const viewport = page.getViewport({ scale: fit * ratio })
        canvas.width = Math.floor(viewport.width)
        canvas.height = Math.floor(viewport.height)
        canvas.style.width = `${Math.floor(viewport.width / ratio)}px`
        canvas.style.height = `${Math.floor(viewport.height / ratio)}px`
        const ctx = canvas.getContext('2d') as CanvasRenderingContext2D
        // الصفحة عربي (dir=rtl)، وكانفس بيورث الاتجاه ده فكروم بيعيد ترتيب
        // الحروف جوه الرسمة والعربي بيطلع مقلوب. لازم الاتجاه ltr على الكانفس.
        ctx.direction = 'ltr'
        await page.render({
          canvasContext: ctx,
          viewport,
        }).promise
      } catch {
        if (!cancelled) setPdfError(true)
      }
    })()
    return () => { cancelled = true }
  }, [currentPage, pdfLoading, pdfError, isImage])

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
    setCurrentPage(prev => (numPages ? Math.min(prev + 1, numPages) : prev + 1))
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
            {pdfLoading && (
              <div className="flex flex-col items-center gap-3 text-ink-muted">
                <span className="h-8 w-8 animate-spin rounded-full border-2 border-black/10" style={{ borderTopColor: 'var(--accent)' }} />
                <span style={{ fontSize: '13px' }}>جاري تحميل الصفحة...</span>
              </div>
            )}

            {pdfError && (
              <div className="flex flex-col items-center gap-3 px-6 text-center">
                <span className="text-ink" style={{ fontSize: '15px', fontWeight: 600 }}>
                  تعذر عرض الملف داخل الصفحة
                </span>
                <a href={fileUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">
                  افتح الملف في تاب جديد
                </a>
              </div>
            )}

            {!pdfError && (
              <canvas
                ref={canvasRef}
                dir="ltr"
                style={{ direction: 'ltr' }}
                className={`mx-auto block max-w-full rounded-md bg-white shadow-sm ${pdfLoading ? 'hidden' : ''}`}
                aria-label={`صفحة ${currentPage} من ${title}`}
              />
            )}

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

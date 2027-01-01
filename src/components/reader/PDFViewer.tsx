'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Download, Maximize2, Minimize2, Minus, Plus } from 'lucide-react'

interface PDFViewerProps {
  bookId: string
  title: string
  author: string
  pdfUrl: string
  initialPage?: number
  totalPages?: number
  allowDownload?: boolean
}

// قارئ PDF على طريقة قارئ موقع الكشافة: عمود واحد فيه كل الصفحات (سكرول متواصل)،
// الصفحة بتترسم بس وهي قريبة من الشاشة وبيتمسح الكانفس بتاعها لما تبعد،
// والتكبير بإصبعين أو بدبل تاب أو بزرارين. الكانفس بيتجاه ltr مخصوص
// عشان العربي ما يتقلبش (نفس علاج موقع الكشافة).

const MAX_PIXELS = 4.2e6 // أقصى عدد بكسل في الصفحة الواحدة (موبايلات ضعيفة)
const MAX_DPR = 2
const KEEP_MARGIN = 900 // px حوالين الشاشة: الصفحات اللي بتترسم قبل ما تبان
const MAX_ZOOM = 5
const MAX_COL = 880 // أقصى عرض لعمود الصفحات على الشاشات الكبيرة
const FIT_RATIO = 1.414 // نسبة ارتفاع/عرض مبدئية لحد ما صفحة ١ تتحمّل

export default function PDFViewer({
  bookId,
  title,
  author,
  pdfUrl,
  initialPage = 1,
  totalPages = 1,
  allowDownload = false,
}: PDFViewerProps) {
  const fileUrl = `/api/books/${bookId}/file`
  const isImage = pdfUrl.endsWith('#image') || /\.(avif|gif|jpe?g|png|webp|bmp)(?:$|[?#])/i.test(pdfUrl)

  const rootRef = useRef<HTMLDivElement | null>(null)
  const stageRef = useRef<HTMLDivElement | null>(null)
  const pagesRef = useRef<HTMLDivElement | null>(null)
  const docRef = useRef<any>(null)
  const observerRef = useRef<IntersectionObserver | null>(null)
  const genRef = useRef(0) // كل إعادة رسم بترفع الجيل، وأي رسم قديم بيتلغي
  const zoomRef = useRef(1)
  const ratioRef = useRef(FIT_RATIO)
  const pageRef = useRef(initialPage)
  const jumpedRef = useRef(false)
  const rafRef = useRef(0)

  const [numPages, setNumPages] = useState(totalPages || 1)
  const [currentPage, setCurrentPage] = useState(initialPage)
  const [zoom, setZoom] = useState(1)
  const [loading, setLoading] = useState(!isImage)
  const [error, setError] = useState(false)
  const [retry, setRetry] = useState(0)
  const [isFullScreen, setIsFullScreen] = useState(false)
  const [jumpPage, setJumpPage] = useState(String(initialPage))
  const [savingProgress, setSavingProgress] = useState(false)

  const setZoomState = useCallback((z: number) => {
    zoomRef.current = z
    setZoom(z)
  }, [])

  const stageWidth = useCallback(() => {
    const st = stageRef.current
    return Math.min(MAX_COL, Math.max(200, (st ? st.clientWidth : 360) - 16))
  }, [])

  const boxOf = useCallback((p: number) => {
    const col = pagesRef.current
    return col ? (col.querySelector(`.rdp[data-p="${p}"]`) as HTMLDivElement | null) : null
  }, [])

  const freePage = useCallback((p: number) => {
    const box = boxOf(p)
    if (!box || box.dataset.busy) return
    box.dataset.done = ''
    box.classList.remove('is-ready')
    const c = box.querySelector('canvas')
    if (c) {
      try {
        c.width = 0
        c.height = 0
      } catch {}
      c.remove()
    }
  }, [boxOf])

  const renderPage = useCallback(async (p: number) => {
    const doc = docRef.current
    if (!doc) return
    const box = boxOf(p)
    if (!box || !box.isConnected) return
    if (box.dataset.done === String(zoomRef.current)) return
    if (box.dataset.busy === String(zoomRef.current)) return
    box.dataset.busy = String(zoomRef.current)
    const gen = genRef.current
    try {
      const page = await doc.getPage(p)
      if (gen !== genRef.current || !box.isConnected) return
      const v1 = page.getViewport({ scale: 1 })
      const cssW = Math.max(80, Math.round(stageWidth() * zoomRef.current))
      const cssH = Math.max(80, Math.round((cssW * v1.height) / v1.width))

      let dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
      const probe = page.getViewport({ scale: (cssW / v1.width) * dpr })
      const px = probe.width * probe.height
      if (px > MAX_PIXELS) dpr = Math.max(0.6, dpr * Math.sqrt(MAX_PIXELS / px))
      const out = page.getViewport({ scale: (cssW / v1.width) * dpr })

      // بنرسم على كانفس منفصل وبنستبدله لما يخلص: كده أي رسم قديم (زوم قديم)
      // ما بيلخبطش الصفحة اللي اتزارت على المقاس الجديد.
      const c = document.createElement('canvas')
      c.width = Math.ceil(out.width)
      c.height = Math.ceil(out.height)
      c.style.width = `${cssW}px`
      c.style.height = `${cssH}px`
      c.style.direction = 'ltr'
      c.setAttribute('aria-hidden', 'true')

      const ctx = c.getContext('2d') as CanvasRenderingContext2D | null
      if (!ctx) return
      // الصفحة عربي (dir=rtl)، وكانفس بيورث الاتجاه ده فكروم بيعيد ترتيب
      // الحروف جوه الرسمة والعربي بيطلع مقلوب. لازم الاتجاه ltr على الكانفس.
      ctx.direction = 'ltr'
      await page.render({ canvasContext: ctx, viewport: out }).promise
      if (gen !== genRef.current || !box.isConnected) return

      box.style.width = `${cssW}px`
      box.style.height = `${cssH}px`
      const old = box.querySelector('canvas')
      if (old) old.remove()
      box.appendChild(c)
      box.dataset.done = String(zoomRef.current)
      box.classList.add('is-ready')
    } catch {
      /* صفحة اتلغت أو فشلت: تفضل مربع فاضي وبتحاول تاني لما ترجع للشاشة */
    } finally {
      box.dataset.busy = ''
    }
  }, [boxOf, stageWidth])

  const updateCurrent = useCallback(() => {
    const st = stageRef.current
    const col = pagesRef.current
    if (!st || !col || !docRef.current) return
    const y = st.scrollTop + st.clientHeight * 0.35
    let p = 1
    Array.from(col.children).forEach((el) => {
      const box = el as HTMLDivElement
      if (box.offsetTop <= y) p = Number(box.dataset.p)
    })
    if (p !== pageRef.current) {
      pageRef.current = p
      setCurrentPage(p)
      setJumpPage(String(p))
    }
  }, [])

  const watch = useCallback(() => {
    const st = stageRef.current
    const col = pagesRef.current
    if (!st || !col) return
    if (observerRef.current) observerRef.current.disconnect()
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          const p = Number((e.target as HTMLDivElement).dataset.p)
          if (e.isIntersecting) renderPage(p)
          else freePage(p)
        })
      },
      { root: st, rootMargin: `${KEEP_MARGIN}px 0px`, threshold: 0 }
    )
    Array.from(col.children).forEach((el) => obs.observe(el))
    observerRef.current = obs
  }, [freePage, renderPage])

  const layout = useCallback(() => {
    const doc = docRef.current
    const col = pagesRef.current
    if (!doc || !col) return
    const n = doc.numPages
    if (col.children.length !== n) {
      let html = ''
      for (let i = 1; i <= n; i++) html += `<div class="rdp" data-p="${i}"></div>`
      col.innerHTML = html
    }
    const w = Math.round(stageWidth() * zoomRef.current)
    col.style.width = `${w}px`
    Array.from(col.children).forEach((el) => {
      const box = el as HTMLDivElement
      box.style.width = `${w}px`
      box.style.height = `${Math.round(w * ratioRef.current)}px`
      box.dataset.done = ''
      box.dataset.busy = ''
      box.classList.remove('is-ready')
      const c = box.querySelector('canvas')
      if (c) c.remove()
    })
    watch()
    const st = stageRef.current
    if (st) {
      const top = st.scrollTop - KEEP_MARGIN
      const bot = st.scrollTop + st.clientHeight + KEEP_MARGIN
      Array.from(col.children).forEach((el) => {
        const box = el as HTMLDivElement
        if (box.offsetTop + box.offsetHeight > top && box.offsetTop < bot) renderPage(Number(box.dataset.p))
      })
    }
  }, [renderPage, stageWidth, watch])

  const scrollToPage = useCallback((p: number, smooth = false) => {
    const st = stageRef.current
    const box = boxOf(p)
    if (!st || !box) return
    st.scrollTo({ top: Math.max(0, box.offsetTop - 8), behavior: smooth ? 'smooth' : 'auto' })
  }, [boxOf])

  const applyZoom = useCallback((z: number, anchorTop?: number) => {
    const st = stageRef.current
    if (!st || !docRef.current) return
    const next = Math.max(1, Math.min(MAX_ZOOM, z))
    if (Math.abs(next - zoomRef.current) < 0.02) return
    const frac = st.scrollHeight ? st.scrollTop / st.scrollHeight : 0
    genRef.current += 1
    setZoomState(next)
    layout()
    st.scrollTop = anchorTop !== undefined ? anchorTop : frac * st.scrollHeight
    updateCurrent()
  }, [layout, setZoomState, updateCurrent])

  /* ===== تحميل الملف ===== */
  useEffect(() => {
    if (isImage) return
    let cancelled = false
    setLoading(true)
    setError(false)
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
        try {
          const p1 = await doc.getPage(1)
          const v = p1.getViewport({ scale: 1 })
          ratioRef.current = v.height / v.width
        } catch {}
        if (cancelled) return
        setLoading(false)
      } catch {
        if (!cancelled) {
          setError(true)
          setLoading(false)
        }
      }
    })()
    return () => {
      cancelled = true
      genRef.current += 1
      if (observerRef.current) observerRef.current.disconnect()
      observerRef.current = null
      docRef.current?.destroy?.()
      docRef.current = null
    }
  }, [fileUrl, isImage, totalPages, retry])

  /* ===== أول رسم بعد ما الملف يتحمّل ===== */
  useEffect(() => {
    if (isImage || loading || error) return
    layout()
    const st = stageRef.current
    if (st) st.scrollTop = 0
    if (!jumpedRef.current && initialPage > 1) {
      jumpedRef.current = true
      const t = setTimeout(() => scrollToPage(initialPage), 120)
      return () => clearTimeout(t)
    }
    jumpedRef.current = true
    updateCurrent()
  }, [loading, error, isImage, initialPage, layout, scrollToPage, updateCurrent])

  /* ===== عدّاد الصفحة بيتحرك مع السكرول ===== */
  useEffect(() => {
    const st = stageRef.current
    if (!st || isImage) return
    const onScroll = () => {
      if (rafRef.current) return
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = 0
        updateCurrent()
      })
    }
    st.addEventListener('scroll', onScroll, { passive: true })
    return () => st.removeEventListener('scroll', onScroll)
  }, [isImage, updateCurrent])

  /* ===== التكبير بإصبعين: تكبير حي بالـCSS وبعدين إعادة رسم عند السيب ===== */
  useEffect(() => {
    const st = stageRef.current
    if (!st || isImage) return
    let d0 = 0
    let z0 = 1
    let k = 1
    const dist = (t: TouchList) =>
      Math.sqrt(Math.pow(t[0].clientX - t[1].clientX, 2) + Math.pow(t[0].clientY - t[1].clientY, 2))
    const onStart = (e: TouchEvent) => {
      if (e.touches.length === 2 && docRef.current) {
        d0 = dist(e.touches)
        z0 = zoomRef.current
        k = 1
      }
    }
    const onMove = (e: TouchEvent) => {
      if (!d0 || !docRef.current || e.touches.length !== 2) return
      e.preventDefault()
      k = Math.max(1, Math.min(MAX_ZOOM, (z0 * dist(e.touches)) / d0)) / z0
      const col = pagesRef.current
      if (!col) return
      const r = st.getBoundingClientRect()
      col.style.transformOrigin = `${(e.touches[0].clientX + e.touches[1].clientX) / 2 - r.left + st.scrollLeft}px ${(e.touches[0].clientY + e.touches[1].clientY) / 2 - r.top + st.scrollTop}px`
      col.style.transform = `scale(${k})`
    }
    const onEnd = (e: TouchEvent) => {
      if (!d0) return
      if (e.touches && e.touches.length > 1) return
      const z = z0 * k
      d0 = 0
      const col = pagesRef.current
      if (col) {
        col.style.transform = ''
        col.style.transformOrigin = ''
      }
      applyZoom(z)
    }
    st.addEventListener('touchstart', onStart, { passive: true })
    st.addEventListener('touchmove', onMove, { passive: false })
    st.addEventListener('touchend', onEnd, { passive: true })
    st.addEventListener('touchcancel', onEnd, { passive: true })
    return () => {
      st.removeEventListener('touchstart', onStart)
      st.removeEventListener('touchmove', onMove)
      st.removeEventListener('touchend', onEnd)
      st.removeEventListener('touchcancel', onEnd)
    }
  }, [applyZoom, isImage])

  /* ===== دبل تاب: ملائم ↔ ٢.٥× ===== */
  useEffect(() => {
    const st = stageRef.current
    if (!st || isImage) return
    let lt = 0
    let lx = 0
    let ly = 0
    let last = 0
    const toggle = () => {
      last = Date.now()
      applyZoom(zoomRef.current > 1.05 ? 1 : 2.5)
    }
    const tap = (x: number, y: number) => {
      const now = Date.now()
      if (now - lt < 320 && Math.sqrt(Math.pow(x - lx, 2) + Math.pow(y - ly, 2)) < 36) {
        lt = 0
        toggle()
        return
      }
      lt = now
      lx = x
      ly = y
    }
    const onEnd = (e: TouchEvent) => {
      if (!docRef.current || e.touches.length) return
      const t = e.changedTouches[0]
      if (t) tap(t.clientX, t.clientY)
    }
    const onDbl = () => {
      if (!docRef.current) return
      if (Date.now() - last < 700) return
      toggle()
    }
    st.addEventListener('touchend', onEnd, { passive: true })
    st.addEventListener('dblclick', onDbl)
    return () => {
      st.removeEventListener('touchend', onEnd)
      st.removeEventListener('dblclick', onDbl)
    }
  }, [applyZoom, isImage])

  /* ===== ملء الشاشة ===== */
  useEffect(() => {
    const onFs = () => setIsFullScreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onFs)
    return () => document.removeEventListener('fullscreenchange', onFs)
  }, [])

  const toggleFullScreen = () => {
    const el = rootRef.current
    if (!el) return
    if (!document.fullscreenElement) {
      const req = el.requestFullscreen || (el as any).webkitRequestFullscreen
      if (req) {
        Promise.resolve(req.call(el))
          .then(() => {
            setIsFullScreen(true)
            setTimeout(() => {
              genRef.current += 1
              layout()
            }, 120)
          })
          .catch(() => setIsFullScreen((v) => !v))
      } else {
        setIsFullScreen((v) => !v)
      }
    } else {
      try {
        document.exitFullscreen?.()
      } catch {}
      setIsFullScreen(false)
      setTimeout(() => {
        genRef.current += 1
        layout()
      }, 120)
    }
  }

  /* ===== حفظ تقدم القراءة ===== */
  useEffect(() => {
    if (isImage) return
    const timer = setTimeout(async () => {
      try {
        setSavingProgress(true)
        await fetch('/api/reading-history', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ bookId, currentPage, totalPages: numPages }),
        })
      } catch (err) {
        console.error('Failed to save reading progress', err)
      } finally {
        setSavingProgress(false)
      }
    }, 1500)
    return () => clearTimeout(timer)
  }, [currentPage, bookId, numPages, isImage])

  const handleJump = (e: React.FormEvent) => {
    e.preventDefault()
    const p = parseInt(jumpPage, 10)
    if (!isNaN(p) && p >= 1) {
      const target = Math.min(p, numPages || p)
      pageRef.current = target
      setCurrentPage(target)
      setJumpPage(String(target))
      scrollToPage(target, true)
    }
  }

  const zoomPct = Math.round(zoom * 100)

  return (
    <div
      ref={rootRef}
      className={
        isFullScreen
          ? 'fixed inset-0 z-50 flex h-screen flex-col bg-dark-400 text-ink'
          : 'flex h-[calc(100dvh-1rem)] flex-col overflow-hidden rounded-2xl border border-primary/20 bg-dark-400 text-ink shadow-purple-lg sm:h-[calc(100dvh-2rem)]'
      }
    >
      {/* الهيدر: رجوع + عنوان */}
      <div className="flex items-center gap-2 border-b border-primary/15 bg-dark-50/90 px-2.5 py-2 backdrop-blur-md sm:px-4">
        <Link
          href={`/books/${bookId}`}
          className="flex shrink-0 items-center gap-1.5 rounded-lg bg-primary/10 px-2.5 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/15"
          aria-label="عودة للكتاب"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
          <span className="hidden sm:inline">عودة للكتاب</span>
        </Link>
        <div className="min-w-0 flex-1 text-center sm:text-start">
          <h1 className="truncate text-[13px] font-bold leading-tight text-ink sm:text-sm">{title}</h1>
          <p className="truncate text-[11px] leading-tight text-primary">{author}</p>
        </div>
        {savingProgress && (
          <span className="hidden shrink-0 animate-pulse text-[10px] text-ink-muted sm:inline">جاري الحفظ...</span>
        )}
      </div>

      {/* شريط الأدوات: سطر واحد، ما يتكسرش */}
      <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto border-b border-primary/10 bg-dark-50/70 px-2 py-1.5 sm:gap-2 sm:px-3">
        {!isImage && (
          <form onSubmit={handleJump} className="flex shrink-0 items-center gap-1">
            <span className="hidden text-[11px] text-ink-muted sm:inline">صفحة</span>
            <input
              type="number"
              min="1"
              max={numPages || undefined}
              value={jumpPage}
              onChange={(e) => setJumpPage(e.target.value)}
              aria-label="رقم الصفحة"
              className="h-8 w-11 rounded-lg border border-primary/25 bg-dark-400 text-center text-[12px] font-bold text-ink outline-none focus:border-primary sm:h-9 sm:w-14 sm:text-[13px]"
            />
            <span className="text-[11px] font-semibold text-ink-muted">/ {numPages || '…'}</span>
          </form>
        )}

        <div className="ms-auto flex shrink-0 items-center gap-1.5">
          {!isImage && (
            <>
              <button
                type="button"
                onClick={() => applyZoom(zoom - 0.35)}
                disabled={zoom <= 1.01}
                aria-label="تصغير"
                title="تصغير"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-primary/20 bg-dark-400 text-ink-muted transition-colors hover:bg-primary/10 hover:text-primary disabled:opacity-40 sm:h-9 sm:w-9"
              >
                <Minus className="h-4 w-4" strokeWidth={2} />
              </button>
              <button
                type="button"
                onClick={() => applyZoom(1)}
                aria-label="ملائم لعرض الشاشة"
                title="ملائم لعرض الشاشة"
                className="inline-flex h-8 min-w-[52px] items-center justify-center rounded-lg border border-primary/20 bg-dark-400 px-1 text-[11px] font-bold text-primary transition-colors hover:bg-primary/10 sm:h-9 sm:text-[12px]"
              >
                {zoom > 1.02 ? `${zoomPct}%` : 'ملائم'}
              </button>
              <button
                type="button"
                onClick={() => applyZoom(zoom + 0.35)}
                disabled={zoom >= MAX_ZOOM - 0.01}
                aria-label="تكبير"
                title="تكبير"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-primary/20 bg-dark-400 text-ink-muted transition-colors hover:bg-primary/10 hover:text-primary disabled:opacity-40 sm:h-9 sm:w-9"
              >
                <Plus className="h-4 w-4" strokeWidth={2} />
              </button>
            </>
          )}

          <button
            type="button"
            onClick={toggleFullScreen}
            aria-label={isFullScreen ? 'خروج من وضع ملء الشاشة' : 'ملء الشاشة'}
            title={isFullScreen ? 'خروج من وضع ملء الشاشة' : 'ملء الشاشة'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-primary/20 bg-dark-400 text-ink-muted transition-colors hover:bg-primary/10 hover:text-primary sm:h-9 sm:w-9"
          >
            {isFullScreen ? (
              <Minimize2 className="h-[17px] w-[17px]" strokeWidth={1.75} />
            ) : (
              <Maximize2 className="h-[17px] w-[17px]" strokeWidth={1.75} />
            )}
          </button>

          {allowDownload && (
            <a
              href={fileUrl}
              download
              aria-label="تحميل"
              title="تحميل"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary px-2.5 text-[12px] font-bold text-white transition-colors hover:bg-primary-700 sm:h-9 sm:px-3"
            >
              <Download className="h-4 w-4" strokeWidth={1.9} />
              <span className="hidden sm:inline">تحميل</span>
            </a>
          )}
        </div>
      </div>

      {/* منطقة الصفحات: سكرول متواصل */}
      <div
        ref={stageRef}
        className="relative w-full min-w-0 flex-1 overflow-auto bg-[#EEF2F7] p-2"
        style={{ touchAction: 'pan-x pan-y' }}
      >
        {isImage ? (
          <img src={fileUrl} alt={title} className="mx-auto block max-h-full max-w-full object-contain" />
        ) : (
          <>
            <div ref={pagesRef} className="mx-auto flex flex-col items-center gap-2.5 will-change-transform" />

            {loading && !error && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#EEF2F7] text-ink-muted">
                <span
                  className="h-8 w-8 animate-spin rounded-full border-2 border-black/10"
                  style={{ borderTopColor: 'var(--accent)' }}
                />
                <span style={{ fontSize: '13px' }}>جاري تحميل الملف...</span>
              </div>
            )}

            {error && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#EEF2F7] px-6 text-center">
                <span className="text-ink" style={{ fontSize: '15px', fontWeight: 600 }}>
                  تعذر عرض الملف داخل الصفحة
                </span>
                <button
                  type="button"
                  onClick={() => setRetry((v) => v + 1)}
                  className="rounded-lg bg-primary px-4 py-2 text-[13px] font-bold text-white transition-colors hover:bg-primary-700"
                >
                  جرّب تاني
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <style jsx>{`
        .rdp {
          position: relative;
          flex: 0 0 auto;
          overflow: hidden;
          border-radius: 8px;
          background: #fff;
          box-shadow: 0 6px 22px rgba(31, 111, 224, 0.12), 0 1px 2px rgba(9, 18, 30, 0.06);
        }
        .rdp::after {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(100deg, #f7f9fc 30%, #eef2f7 50%, #f7f9fc 70%);
          background-size: 200% 100%;
          animation: rdShimmer 1.6s linear infinite;
          opacity: 1;
          transition: opacity 0.25s ease;
        }
        .rdp.is-ready::after {
          opacity: 0;
          animation: none;
        }
        @keyframes rdShimmer {
          0% {
            background-position: 200% 0;
          }
          100% {
            background-position: -200% 0;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .rdp::after {
            animation: none;
          }
        }
      `}</style>
    </div>
  )
}

'use client'

import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { ChevronDown, Check } from 'lucide-react'

const OPTIONS = [
  { value: 'latest', label: 'الأحدث إضافة' },
  { value: 'mostRead', label: 'الأكثر قراءة' },
  { value: 'bestSeller', label: 'الأكثر مبيعًا' },
  { value: 'priceAsc', label: 'السعر: من الأقل للأعلى' },
  { value: 'priceDesc', label: 'السعر: من الأعلى للأقل' },
]

export default function SortSelect({ value }: { value: string }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [open, setOpen] = useState(false)
  const boxRef = useRef<HTMLDivElement | null>(null)

  const current = OPTIONS.find(o => o.value === value) || OPTIONS[0]

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  const choose = (next: string) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('sort', next)
    setOpen(false)
    router.push(`${pathname}?${params.toString()}`)
  }

  return (
    <div ref={boxRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex h-10 items-center gap-2 rounded-md border bg-white px-4 text-[13px] font-semibold text-ink transition-colors hover:bg-[#FAFBFC]"
        style={{ borderColor: 'var(--border)', boxShadow: 'var(--shadow-sm)' }}
      >
        <span className="text-ink2">ترتيب:</span>
        {current.label}
        <ChevronDown className={`h-4 w-4 text-ink2 transition-transform ${open ? 'rotate-180' : ''}`} strokeWidth={1.75} />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute left-0 top-12 z-30 w-56 overflow-hidden rounded-lg border bg-white p-1"
          style={{ borderColor: 'var(--border)', boxShadow: 'var(--shadow-lg)' }}
        >
          {OPTIONS.map(o => {
            const active = o.value === current.value
            return (
              <button
                key={o.value}
                role="option"
                aria-selected={active}
                onClick={() => choose(o.value)}
                className={`flex w-full items-center justify-between rounded-sm px-3 py-2 text-[13px] transition-colors ${
                  active ? 'font-semibold' : 'text-ink2 hover:bg-[#F5F7FA]'
                }`}
                style={active ? { background: 'var(--accent-soft)', color: 'var(--accent-strong)' } : undefined}
              >
                {o.label}
                {active && <Check className="h-4 w-4" strokeWidth={2} />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

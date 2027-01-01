'use client'

import { useEffect } from 'react'
import Link from 'next/link'

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
      <div
        className="mb-5 flex h-24 w-24 items-center justify-center rounded-full"
        style={{ background: 'var(--accent-soft)' }}
      >
        <span className="font-extrabold" style={{ fontSize: '28px', color: 'var(--accent-strong)' }}>!</span>
      </div>
      <h1 className="mb-2 font-bold text-ink" style={{ fontSize: '24px' }}>حصلت مشكلة مؤقتة</h1>
      <p className="mb-6 max-w-md text-ink2" style={{ fontSize: '16px', lineHeight: 1.75 }}>
        الصفحة مش راضية تفتح دلوقتي. جرّب تاني، ولو المشكلة كملت ارجع للرئيسية.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button onClick={reset} className="btn-primary">جرّب تاني</button>
        <Link href="/" className="btn-gold">الرئيسية</Link>
      </div>
    </div>
  )
}

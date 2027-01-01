'use client'

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="ar" dir="rtl">
      <body style={{ margin: 0, fontFamily: 'system-ui, Tahoma, sans-serif', background: '#F5F5F7' }}>
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px', textAlign: 'center' }}>
          <h1 style={{ fontSize: '24px', color: '#1C1C1E', margin: '0 0 8px' }}>حصلت مشكلة في الموقع</h1>
          <p style={{ fontSize: '16px', color: '#5B6B80', lineHeight: 1.75, margin: '0 0 20px' }}>
            جرّب تحديث الصفحة.
          </p>
          <button
            onClick={reset}
            style={{ background: '#1F6FE0', color: '#fff', border: 0, borderRadius: '12px', height: '48px', padding: '0 24px', fontSize: '15px', fontWeight: 600, cursor: 'pointer' }}
          >
            جرّب تاني
          </button>
        </div>
      </body>
    </html>
  )
}

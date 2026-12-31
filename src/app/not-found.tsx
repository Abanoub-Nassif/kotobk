import Link from 'next/link'
import { Home } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-hero text-center">
<div className="glass-dark p-10 sm:p-14 rounded-3xl border border-primary/30 shadow-purple-lg max-w-md w-full">
<span className="text-7xl font-black text-gradient block mb-2">404</span>
<h1 className="text-2xl font-bold text-ink mb-3">الصفحة غير موجودة</h1>
<p className="text-ink-muted text-xs mb-8 leading-relaxed">
          يبدو أن الصفحة التي تبحث عنها قد تم نقلها أو أنها غير متوفرة حالياً في رفوف كتبك.
        </p>
<Link href="/" className="btn-primary w-full py-3.5 rounded-xl font-bold text-xs block shadow-purple">
          العودة للصفحة الرئيسية <Home className="inline w-4 h-4 align-[-2px]" strokeWidth={1.75} />
</Link>
</div>
</div>
  )
}

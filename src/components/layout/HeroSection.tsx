import Link from 'next/link'
import { ArrowLeft, Check } from 'lucide-react'

interface HeroSectionProps {
  startPrice?: string
}

export default function HeroSection({ startPrice }: HeroSectionProps) {
  return (
    <>
      <section className="bg-hero pt-14 pb-16 sm:pt-20 sm:pb-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-3xl text-right">
            <p className="type-label text-ink-faint mb-6">
              مكتبتك الإلكترونية العربية الأولى
            </p>

            <h1 className="type-hero font-display font-bold text-ink mb-6">
              اقرأ آلاف الكتب العربية أونلاين
            </h1>

            <p className="type-sub text-ink-muted mb-9 max-w-2xl">
              عالم من الكتب... بين يديك. اكتشف عوالم جديدة، واقرأ قصصًا ومعارف لا تنتهي مع كتبك،
              بصيغة PDF على أي جهاز.
            </p>

            <div className="flex items-center gap-7 flex-wrap mb-10">
              <Link href="/books" className="btn-primary">
                اكتشف الكتب
              </Link>
              <Link href="/books?filter=free" className="link-quiet">
                الكتب المجانية
                <ArrowLeft className="w-4 h-4" />
              </Link>
            </div>

            <ul className="space-y-3 type-body text-ink-muted">
              <li className="flex items-start gap-3">
                <Check className="w-4 h-4 mt-1.5 shrink-0 text-primary" strokeWidth={2.5} />
                <span>
                  كتب مجانية وكتب مدفوعة
                  {startPrice ? ` تبدأ من ${startPrice}` : ''} — السعر ظاهر على كل كتاب قبل ما تفتحه.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Check className="w-4 h-4 mt-1.5 shrink-0 text-primary" strokeWidth={2.5} />
                <span>الدفع مرة واحدة، والقراءة أونلاين فورًا — من غير شحن ومن غير انتظار.</span>
              </li>
              <li className="flex items-start gap-3">
                <Check className="w-4 h-4 mt-1.5 shrink-0 text-primary" strokeWidth={2.5} />
                <span>مكتبتك بتفضل معاك على أي جهاز، وتقدر تكمّل من المكان اللي وقفت فيه.</span>
              </li>
            </ul>

            <div className="flex items-center gap-8 mt-12 type-body text-ink-faint">
              <span>آلاف الكتب</span>
              <span className="w-px h-4 bg-black/[0.06]" />
              <span>قرّاء من كل مكان</span>
              <span className="w-px h-4 bg-black/[0.06]" />
              <span>تقييم 5.0</span>
            </div>
          </div>
        </div>
      </section>

      <div className="mobile-cta">
        <Link href="/books" className="btn-primary w-full">
          اكتشف الكتب
        </Link>
      </div>
    </>
  )
}

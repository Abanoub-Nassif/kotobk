import Link from 'next/link'
import { ArrowLeft, Check } from 'lucide-react'

interface HeroSectionProps {
  startPrice?: string
}

export default function HeroSection({ startPrice }: HeroSectionProps) {
  return (
    <>
      <section className="bg-hero has-mobile-cta pt-24 pb-16 sm:pt-28 sm:pb-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">

            <div className="text-right">
              <h1 className="type-hero font-display font-bold text-ink mb-6">
                مكتبتك العربية في جيبك
              </h1>

              <p className="type-sub text-ink-muted mb-9 max-w-2xl">
                كتب عربية بصيغة PDF، تقراها أونلاين على أي جهاز — من غير تحميل تطبيق.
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
            </div>

            <div className="w-full flex justify-center lg:justify-center">
              <div
                className="hero-art w-full max-w-[250px] sm:max-w-[320px] lg:max-w-[440px] aspect-[16/11] lg:aspect-[4/3]"
                aria-hidden="true"
              />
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

import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

interface HeroSectionProps {
  startPrice?: string
}

export default function HeroSection({ startPrice }: HeroSectionProps) {
  return (
    <>
      <section className="bg-hero pt-24 pb-16 sm:pt-28 sm:pb-24">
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

              <div className="glass rounded-2xl border border-white/70 shadow-[0_10px_30px_rgba(9,18,30,0.06)] px-5 py-4 sm:px-6 sm:py-5">
                <ul className="space-y-2.5 type-body text-ink-muted">
                  <li>
                    كتب مجانية وكتب مدفوعة{startPrice ? ` تبدأ من ${startPrice}` : ''} — السعر ظاهر على كل كتاب قبل ما تفتحه.
                  </li>
                  <li>الدفع مرة واحدة، والقراءة أونلاين فورًا — من غير شحن ومن غير انتظار.</li>
                  <li>مكتبتك بتفضل معاك على أي جهاز، وتقدر تكمّل من المكان اللي وقفت فيه.</li>
                </ul>
              </div>
            </div>

            <div className="w-full flex justify-center lg:justify-center order-first lg:order-none">
              <div
                className="hero-art w-full max-w-[260px] sm:max-w-[330px] lg:max-w-[460px] aspect-[3/2]"
                aria-hidden="true"
              />
            </div>

          </div>
        </div>
      </section>

    </>
  )
}

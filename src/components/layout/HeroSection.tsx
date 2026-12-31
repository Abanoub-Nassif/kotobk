import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

interface HeroSectionProps {
  startPrice?: string
}

export default function HeroSection({ startPrice }: HeroSectionProps) {
  return (
    <>
      <section className="bg-hero pt-24 pb-16 sm:pt-28 sm:pb-24 lg:min-h-[720px] lg:flex lg:items-center">
        <div className="container-page w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">

            <div className="text-center">
              <div className="glass rounded-[28px] border border-white/70 shadow-[0_14px_44px_rgba(9,18,30,0.07)] px-6 py-9 sm:px-10 sm:py-12">
                <h1 className="font-display font-bold text-ink mb-5" style={{ fontSize: 'clamp(36px, 5vw, 64px)', lineHeight: 1.1, letterSpacing: '-0.02em' }}>
                  مكتبتك العربية في جيبك
                </h1>

                <p className="text-ink-muted mx-auto" style={{ fontSize: '18px', lineHeight: 1.8, maxWidth: '560px' }}>
                  كتب عربية بصيغة PDF، تقراها أونلاين على أي جهاز — من غير تحميل تطبيق.
                </p>

                <div className="flex items-center justify-center gap-5 flex-wrap mt-9">
                  <Link href="/books" className="btn-primary" style={{ height: '52px', padding: '0 28px' }}>
                    اكتشف الكتب
                  </Link>
                  <Link href="/books?filter=free" className="link-quiet">
                    الكتب المجانية
                    <ArrowLeft className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>

            <div className="w-full flex justify-center lg:justify-center order-first lg:order-none">
              <div
                className="hero-art w-full max-w-[300px] sm:max-w-[420px] lg:max-w-[520px] aspect-[3/2]"
                aria-hidden="true"
              />
            </div>

          </div>
        </div>
      </section>

    </>
  )
}

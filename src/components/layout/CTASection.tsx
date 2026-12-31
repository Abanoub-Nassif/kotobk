'use client'

import Link from 'next/link'
import { useSession } from 'next-auth/react'

export default function CTASection() {
  const { data: session } = useSession()

  return (
    <section className="py-16 sm:py-24">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-3xl text-right border-t border-black/[0.08] pt-12">
          <h2 className="type-title font-display font-bold text-ink mb-4">
            ابدأ رحلتك مع القراءة اليوم
          </h2>
          <p className="type-body text-ink-muted mb-8 max-w-2xl">
            انضم إلى مجتمع قراء «كتبك» واستمتع بمكتبة ثرية من أروع الكتب والروايات بصيغة PDF
            قابلة للقراءة الفورية من أي جهاز.
          </p>

          <div className="flex items-center gap-7 flex-wrap">
            {session ? (
              <Link href="/books" className="btn-primary">
                تصفح جميع الكتب
              </Link>
            ) : (
              <>
                <Link href="/auth/register" className="btn-primary">
                  أنشئ حسابك مجاناً
                </Link>
                <Link href="/books" className="link-quiet">
                  استكشف المكتبة
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

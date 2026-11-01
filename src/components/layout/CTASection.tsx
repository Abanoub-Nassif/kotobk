'use client'

import Link from 'next/link'
import { useSession } from 'next-auth/react'

export default function CTASection() {
  const { data: session } = useSession()

  return (
    <section className="py-20 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-primary-900/30 via-primary/10 to-primary-900/30 pointer-events-none" />
      <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[700px] h-[300px] bg-primary/20 blur-[100px] rounded-full pointer-events-none" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 relative z-10 text-center">
        <div className="glass-dark p-8 sm:p-14 rounded-3xl border border-primary/30 shadow-purple-lg">
          <span className="text-3xl mb-4 inline-block">✨</span>
          <h2 className="text-3xl sm:text-5xl font-black text-white mb-6 leading-tight">
            ابدأ رحلتك مع القراءة اليوم
          </h2>
          <p className="text-gray-300 text-base sm:text-lg max-w-2xl mx-auto mb-8 leading-relaxed">
            انضم إلى مجتمع قراء «كتبك» واستمتع بمكتبة ثرية من أروع الكتب والروايات بصيغة PDF قابلة للقراءة الفورية من أي جهاز.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {session ? (
              <Link href="/books" className="btn-primary px-8 py-3.5 text-base rounded-xl font-bold">
                تصفح جميع الكتب
              </Link>
            ) : (
              <>
                <Link href="/auth/register" className="btn-primary px-8 py-3.5 text-base rounded-xl font-bold">
                  أنشئ حسابك مجاناً
                </Link>
                <Link href="/books" className="btn-secondary px-8 py-3.5 text-base rounded-xl">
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

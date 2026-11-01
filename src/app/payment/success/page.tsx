import MainLayout from '@/components/layout/MainLayout'
import Link from 'next/link'

interface SuccessPageProps {
  searchParams: { orderNumber?: string }
}

export default function PaymentSuccessPage({ searchParams }: SuccessPageProps) {
  const { orderNumber } = searchParams

  return (
    <MainLayout>
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="glass-dark p-8 sm:p-10 rounded-3xl border border-emerald-500/30 shadow-purple-lg">
          <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-3xl mx-auto mb-4">
            ✓
          </div>
          <h1 className="text-2xl font-black text-white mb-2">تم الدفع بنجاح! 🎉</h1>
          <p className="text-gray-300 text-xs mb-4">
            شكراً لثقتك في كتبك. تمت إضافة الكتب المشتراة إلى مكتبتك الشخصية ويمكنك البدء في قراءتها فوراً.
          </p>

          {orderNumber && (
            <div className="bg-white/5 p-3 rounded-xl text-xs text-primary-300 mb-6 border border-primary/20">
              <span>رقم الطلب: </span>
              <b className="text-white">{orderNumber}</b>
            </div>
          )}

          <div className="space-y-2">
            <Link href="/library" className="btn-primary w-full py-3.5 rounded-xl font-bold text-xs block">
              الذهاب إلى مكتبتي لقراءة الكتب ←
            </Link>
            <Link href="/books" className="btn-secondary w-full py-3 rounded-xl font-bold text-xs block">
              تصفح المزيد من الكتب
            </Link>
          </div>
        </div>
      </div>
    </MainLayout>
  )
}

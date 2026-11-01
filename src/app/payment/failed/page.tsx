import MainLayout from '@/components/layout/MainLayout'
import Link from 'next/link'

export default function PaymentFailedPage() {
  return (
    <MainLayout>
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="glass-dark p-8 sm:p-10 rounded-3xl border border-red-500/30 shadow-purple-lg">
          <div className="w-16 h-16 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center text-3xl mx-auto mb-4">
            ✕
          </div>
          <h1 className="text-2xl font-black text-white mb-2">فشلت عملية الدفع</h1>
          <p className="text-gray-300 text-xs mb-6 leading-relaxed">
            تعذر تأكيد عملية الدفع من قبل بوابة الدفع أو تم إلغاؤها. لم يتم خصم أي مبالغ. يمكنك المحاولة مجدداً أو اختيار وسيلة دفع أخرى.
          </p>

          <div className="space-y-2">
            <Link href="/checkout" className="btn-primary w-full py-3.5 rounded-xl font-bold text-xs block">
              إعادة محاولة الدفع
            </Link>
            <Link href="/cart" className="btn-secondary w-full py-3 rounded-xl font-bold text-xs block">
              العودة للسلة
            </Link>
          </div>
        </div>
      </div>
    </MainLayout>
  )
}

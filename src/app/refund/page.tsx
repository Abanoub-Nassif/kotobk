import MainLayout from '@/components/layout/MainLayout'

export default function RefundPage() {
  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14">
        <h1 className="text-3xl font-black text-ink mb-6">سياسة الاسترجاع</h1>
        <div className="glass p-8 rounded-3xl border border-black/[0.06] space-y-4 text-xs text-ink-muted leading-relaxed">
          <p>
            نظراً للطبيعة الرقمية للمنتجات (كتب إلكترونية بصيغة PDF فورية الوصول)، فإن عمليات الشراء تعد نهائية بمجرد فتح الملف أو إضافته للمكتبة.
          </p>
          <p>
            في حال واجهتك أي مشكلة تقنية حالت دون وصولك للكتاب، يمكنك التواصل مع فريق الدعم الفني لحل المشكلة فوراً أو استرداد المبلغ إذا تعذر حلها.
          </p>
        </div>
      </div>
    </MainLayout>
  )
}

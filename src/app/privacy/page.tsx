import MainLayout from '@/components/layout/MainLayout'

export default function PrivacyPage() {
  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14">
        <h1 className="text-3xl font-black text-white mb-6">سياسة الخصوصية</h1>
        <div className="glass p-8 rounded-3xl border border-white/5 space-y-4 text-xs text-gray-300 leading-relaxed">
          <p>
            نحن في منصة «كتبك» نلتزم بحماية خصوصية بياناتك الشخصية ومعلومات حسابك. جميع كلمات المرور مشفرة بواسطة خوارزميات أمان متطورة ولا يمكن لأي طرف ثالث الاطلاع عليها.
          </p>
          <h3 className="font-bold text-white text-sm pt-2">البيانات التي نجمعها</h3>
          <p>
            نجمع فقط المعلومات الضرورية لتشغيل حسابك وتقديم خدمات القراءة وتأكيد عمليات الشراء ومتابعة قراءاتك، مثل الاسم والبريد الإلكتروني وسجل القراءة.
          </p>
          <h3 className="font-bold text-white text-sm pt-2">أمان المدفوعات</h3>
          <p>
            لا نقوم بحفظ أي بيانات لبطاقاتك الائتمانية على خوادمنا؛ تتم جميع عمليات الدفع عبر بوابات دفع مصرفية مشفرة ومصرحة رسمياً.
          </p>
        </div>
      </div>
    </MainLayout>
  )
}

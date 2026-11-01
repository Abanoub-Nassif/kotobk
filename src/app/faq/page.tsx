import MainLayout from '@/components/layout/MainLayout'

export default function FAQPage() {
  const faqs = [
    {
      q: 'كيف يمكنني قراءة الكتب بعد الشراء أو الكتب المجانية؟',
      a: 'يمكنك قراءة أي كتاب بنقرة واحدة عبر متصفحك مباشرة من خلال القارئ التفاعلي المدمج دون الحاجة لتحميل أي برامج خارجية.',
    },
    {
      q: 'هل يتم حفظ مكان توقفي في القراءة؟',
      a: 'نعم! يقوم النظام تلقائياً بحفظ آخر صفحة قرأتها في كل كتاب حتى تستأنف القراءة من نفس النقطة من أي جهاز عند تسجيل دخولك.',
    },
    {
      q: 'ما هي طرق الدفع المتاحة؟',
      a: 'ندعم البطاقات البنكية (Visa, MasterCard, Meeza) وخدمات فوري في مصر والمحافظ الإلكترونية كفودافون كاش واتصالات وأورنج ووي.',
    },
    {
      q: 'هل يمكنني تحميل الكتب على جهازي؟',
      a: 'يحدد ذلك خيار إتاحة التحميل الخاص بكل كتاب وفقاً لرغبة إدارة المتجر وحقوق النشر، حيث تتاح بعض الكتب للقراءة المباشرة فقط وبعضها يتيح التحميل بصيغة PDF.',
    },
  ]

  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14">
        <div className="text-center mb-10">
          <span className="text-4xl mb-2 inline-block">❓</span>
          <h1 className="text-3xl sm:text-4xl font-black text-white mb-2">الأسئلة الشائعة</h1>
          <p className="text-gray-400 text-xs">إجابات على أكثر الأسئلة شيوعاً حول منصة كتبك</p>
        </div>

        <div className="space-y-4">
          {faqs.map((f, i) => (
            <div key={i} className="glass p-6 rounded-2xl border border-white/5">
              <h3 className="font-bold text-white text-sm mb-2">❓ {f.q}</h3>
              <p className="text-gray-400 text-xs leading-relaxed">{f.a}</p>
            </div>
          ))}
        </div>
      </div>
    </MainLayout>
  )
}

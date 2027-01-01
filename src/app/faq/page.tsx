import MainLayout from '@/components/layout/MainLayout'
import { HelpCircle } from 'lucide-react'

import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'الأسئلة الشائعة',
  description: 'إجابات عن أكثر الأسئلة تكرارًا حول الشراء والقراءة على كتبك.',
}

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
<HelpCircle className="w-4 h-4" strokeWidth={1.75} />
<h1 className="text-3xl sm:text-4xl font-black text-ink mb-2">الأسئلة الشائعة</h1>
<p className="text-ink-muted text-xs">إجابات على أكثر الأسئلة شيوعاً حول منصة كتبك</p>
</div>
<div className="space-y-4">
          {faqs.map((f, i) => (
            <div key={i} className="glass p-6 rounded-2xl border border-black/[0.06]">
<h3 className="font-bold text-ink text-sm mb-2"><HelpCircle className="inline w-6 h-6 align-[-3px]" strokeWidth={1.75} /> {f.q}</h3>
<p className="text-ink-muted text-xs leading-relaxed">{f.a}</p>
</div>
          ))}
        </div>
</div>
</MainLayout>
  )
}

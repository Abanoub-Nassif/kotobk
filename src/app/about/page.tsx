import MainLayout from '@/components/layout/MainLayout'
import { BookOpen } from 'lucide-react'

export default function AboutPage() {
  return (
    <MainLayout>
<div className="max-w-4xl mx-auto px-4 sm:px-6 py-14">
<div className="text-center mb-12">
<BookOpen className="w-4 h-4" strokeWidth={1.75} />
<h1 className="text-3xl sm:text-5xl font-black text-ink mb-4">من نحن | كتبك KOTOBK</h1>
<p className="text-primary text-sm max-w-xl mx-auto">
            منصة عربية رائدة مكرسة لنشر المعرفة وجعل القراءة تجربة رقمية استثنائية وسهلة للجميع
          </p>
</div>
<div className="glass p-8 sm:p-12 rounded-3xl border border-black/[0.06] space-y-6 text-ink-muted text-sm leading-relaxed">
<h2 className="text-xl font-bold text-ink mb-2">رؤيتنا</h2>
<p>
            انطلقت منصة «كتبك» برؤية واضحة تهدف إلى إثراء المحتوى المعرفي العربي وتوفير أحدث الكتب والروايات بصيغة رقمية فائقة الجودة. نؤمن بأن المعرفة حق لكل شغوف بالقراءة، ونسعى لتجاوز كل الحدود الجغرافية لنضع بين يديك أعظم الأعمال الفكرية والأدبية.
          </p>
<h2 className="text-xl font-bold text-ink mb-2 pt-4">ما يميزنا</h2>
<ul className="list-disc list-inside space-y-2 text-ink-muted">
<li>قارئ PDF متطور مدمج يتيح لك القراءة الفورية دون الحاجة إلى تحميل تطبيقات إضافية.</li>
<li>حفظ تلقائي لآخر صفحة وصل إليها القارئ لاستكمال القراءة بسلاسة تامة.</li>
<li>فيديوهات شرح وملخصات مرئية لكل كتاب.</li>
<li>طرق دفع إلكترونية آمنة ومتنوعة ومناسبة لجميع الدول العربية.</li>
<li>دعم كامل لجميع الأجهزة الذكية وشاشات الحواسيب والهواتف بتصميم فاخر.</li>
</ul>
</div>
</div>
</MainLayout>
  )
}

import MainLayout from '@/components/layout/MainLayout'

export default function TermsPage() {
  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14">
        <h1 className="text-3xl font-black text-ink mb-6">شروط الاستخدام</h1>
        <div className="glass p-8 rounded-3xl border border-black/[0.06] space-y-4 text-xs text-ink-muted leading-relaxed">
          <p>
            باستخدامك لمنصة كتبك، فإنك توافق على الالتزام بكافة الشروط والأحكام المنصوص عليها هنا لحماية حقوق الملكية الفكرية للكتاب والناشرين.
          </p>
          <h3 className="font-bold text-ink text-sm pt-2">حقوق الملكية الفكرية</h3>
          <p>
            كافة محتويات الكتب والملفات المرفوعة تخضع لحقوق النشر والتوزيع، ولا يجوز إعادة بيعها أو توزيعها دون إذن رسمي مسبق من إدارة المنصة.
          </p>
        </div>
      </div>
    </MainLayout>
  )
}

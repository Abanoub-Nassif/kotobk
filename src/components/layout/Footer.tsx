import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="border-t border-primary/10 bg-dark-50/50 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Brand */}
          <div className="md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary-800 flex items-center justify-center shadow-purple">
                <span className="text-white font-bold text-lg">ك</span>
              </div>
              <div>
                <span className="text-white font-bold text-xl">كتبك</span>
                <span className="text-primary-400 text-xs block leading-none">KOTOBK</span>
              </div>
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed">
              متجرك الإلكتروني للكتب العربية والعالمية. اكتشف عوالم جديدة من المعرفة والإبداع.
            </p>
            <div className="flex gap-3 mt-4">
              {['𝕏', '📘', '📸', '▶️'].map((icon, i) => (
                <button key={i} className="w-9 h-9 rounded-xl glass flex items-center justify-center text-gray-400 hover:text-white hover:border-primary/50 transition-all text-sm border border-white/10">
                  {icon}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">روابط سريعة</h3>
            <ul className="space-y-2">
              {[
                { href: '/books', label: 'جميع الكتب' },
                { href: '/categories', label: 'التصنيفات' },
                { href: '/books?filter=free', label: 'الكتب المجانية' },
                { href: '/videos', label: 'فيديوهات الشرح' },
                { href: '/search', label: 'البحث المتقدم' },
              ].map(link => (
                <li key={link.href}>
                  <Link href={link.href} className="text-gray-400 hover:text-primary-300 text-sm transition-colors flex items-center gap-2">
                    <span className="text-primary/60">←</span>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account */}
          <div>
            <h3 className="text-white font-semibold mb-4">الحساب</h3>
            <ul className="space-y-2">
              {[
                { href: '/auth/register', label: 'إنشاء حساب جديد' },
                { href: '/auth/login', label: 'تسجيل الدخول' },
                { href: '/library', label: 'مكتبتي' },
                { href: '/profile', label: 'الملف الشخصي' },
                { href: '/cart', label: 'سلة المشتريات' },
              ].map(link => (
                <li key={link.href}>
                  <Link href={link.href} className="text-gray-400 hover:text-primary-300 text-sm transition-colors flex items-center gap-2">
                    <span className="text-primary/60">←</span>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-white font-semibold mb-4">معلومات</h3>
            <ul className="space-y-2">
              {[
                { href: '/about', label: 'من نحن' },
                { href: '/contact', label: 'اتصل بنا' },
                { href: '/faq', label: 'الأسئلة الشائعة' },
                { href: '/privacy', label: 'سياسة الخصوصية' },
                { href: '/terms', label: 'شروط الاستخدام' },
                { href: '/refund', label: 'سياسة الاسترجاع' },
              ].map(link => (
                <li key={link.href}>
                  <Link href={link.href} className="text-gray-400 hover:text-primary-300 text-sm transition-colors flex items-center gap-2">
                    <span className="text-primary/60">←</span>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-primary/10 mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-gray-500 text-sm">
            © {new Date().getFullYear()} كتبك | KOTOBK. جميع الحقوق محفوظة.
          </p>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span>صُنع بـ</span>
            <span className="text-red-400">❤️</span>
            <span>للقراء العرب</span>
          </div>
        </div>
      </div>
    </footer>
  )
}

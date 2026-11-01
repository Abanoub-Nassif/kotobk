# كتبك | KOTOBK 📚
> متجر كتب إلكترونية عربي متكامل واحترافي لبيع وعرض وقراءة الكتب بصيغة PDF.

![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?style=for-the-badge&logo=prisma)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)

---

## 🌟 مميزات المنصة

- 🎨 **هوية بصرية ملكية داكنة:** درجات الأسود مع البنفسجي والذهبي، مؤثرات زجاجية (Glassmorphism)، وإضاءات ناعمة داعمة لـ RTL بالكامل.
- 📖 **قارئ PDF تفاعلي مدمج:** تصفح وتكبير/تصغير وشاشة كاملة وحفظ تلقائي لآخر صفحة وصل إليها القارئ.
- 🔒 **حماية أمنية صارمة:** ملفات الكتب المدفوعة محمية بسيرفر خفي؛ لا يمكن فتحها إلا بعد إتمام عملية الشراء.
- ⚙️ **لوحة تحكم شاملة (Admin Dashboard):**
  - إدارة الكتب ورفع ملفات PDF والأغلفة مباشرة.
  - إدارة التصنيفات (10 تصنيفات افتراضية جاهزة وقابلة للتعديل والإضافة).
  - إدارة الفيديوهات وملخصات الكتب.
  - إدارة المستخدمين والطلبات والمبيعات والإحصائيات.
- 💳 **نظام سلة ومشتريات متكامل:** جاهز للربط ببوابات الدفع (فيزا، فوري، المحافظ الإلكترونية).

---

## 🚀 التشغيل المحلي (Local Development)

```bash
# 1. تثبيت الحزم
npm install

# 2. توليد Prisma ودفع قاعدة البيانات
npx prisma db push
npm run db:seed

# 3. تشغيل خادم التطوير
npm run dev
```

افتح المتصفح على: `http://localhost:3000`

---

## 🌐 النشر المباشر على Vercel و GitHub (دقيقة واحدة مجاناً)

1. أنشئ مستودعاً جديداً على حسابك في GitHub وادفع الكود إليه:
```bash
git remote add origin https://github.com/USERNAME/kotobk.git
git branch -M main
git push -u origin main
```

2. ادخل على **[Vercel](https://vercel.com)** واضغط **Add New Project** ثم اختر مستودع `kotobk`.

3. في إعدادات البيئة (Environment Variables) أضف:
- `DATABASE_URL` (رابط قاعدة بيانات سحابية مجانية من Supabase أو Neon.tech أو Vercel Postgres)
- `NEXTAUTH_SECRET` (أي نص عشوائي قوي)
- `NEXTAUTH_URL` (رابط موقعك على Vercel)
- `ADMIN_EMAIL` (بريدك الإلكتروني)
- `ADMIN_PASSWORD` (كلمة مرور الأدمن)

4. اضغط **Deploy**!

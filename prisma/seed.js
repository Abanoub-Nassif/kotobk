const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
  console.log('--- بدء تهيئة قاعدة بيانات متجر كتبك ---')

  // 1. Create Default Categories (No books added, as requested)
  const defaultCategories = [
    { name: 'الرعب', slug: 'horror', icon: '👻', order: 1, description: 'أقوى روايات وقصص الرعب والإثارة والتشويق' },
    { name: 'الغموض', slug: 'mystery', icon: '🔍', order: 2, description: 'ألغاز غامضة وأحداث مشوقة تأسر العقول' },
    { name: 'التحقيقات', slug: 'detective', icon: '🕵️', order: 3, description: 'جرائم معقدة وتحقيقات بوليسية ذكية' },
    { name: 'المغامرات', slug: 'adventure', icon: '⚔️', order: 4, description: 'رحلات مثيرة واستكشافات ملحمية' },
    { name: 'التاريخ', slug: 'history', icon: '📜', order: 5, description: 'سير وحضارات وأحداث شكلت التاريخ الإنساني' },
    { name: 'الخيال العلمي', slug: 'sci-fi', icon: '🚀', order: 6, description: 'عوالم مستقبلية وتقنيات متقدمة وفضاء' },
    { name: 'الروايات', slug: 'novels', icon: '📖', order: 7, description: 'أروع الأعمال الأدبية والروايات الإبداعية' },
    { name: 'التنمية البشرية', slug: 'self-help', icon: '💡', order: 8, description: 'تطوير الذات والقيادة والنجاح الشخصي' },
    { name: 'التعليم', slug: 'education', icon: '🎓', order: 9, description: 'كتب ومناهج أكاديمية وعلمية قيمة' },
    { name: 'الثقافة العامة', slug: 'culture', icon: '🌍', order: 10, description: 'معارف متنوعة تثري الفكر والمعرفة العامة' },
  ]

  for (const cat of defaultCategories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    })
  }
  console.log('✓ تم إنشاء التصنيفات الافتراضية بنجاح')

  // 2. Create Default Admin User
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@kotobk.com'
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@kotobk2024'
  const hashedPassword = await bcrypt.hash(adminPassword, 12)

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { role: 'admin' },
    create: {
      name: 'مدير كتبك',
      email: adminEmail,
      password: hashedPassword,
      role: 'admin',
    },
  })
  console.log(`✓ تم إنشاء حساب المدير: ${adminEmail}`)
  console.log('✓ المتجر فارغ تماماً من أي كتب وهمية كما هو مطلوب 100%')
}

main()
  .catch(e => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

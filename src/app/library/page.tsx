import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import MainLayout from '@/components/layout/MainLayout'
import Link from 'next/link'
import ImageWithFallback from '@/components/ImageWithFallback'
import { formatPrice, formatDate } from '@/lib/utils'

export const dynamic = 'force-dynamic'

export default async function LibraryPage() {
  const session = await getServerSession(authOptions)
  if (!session) {
    redirect('/auth/login?callbackUrl=/library')
  }

  const userId = (session.user as any).id

  const [libraryItems, readingHistory, favorites, orders] = await Promise.all([
    prisma.libraryItem.findMany({
      where: { userId },
      include: {
        book: {
          include: { category: true },
        },
      },
      orderBy: { addedAt: 'desc' },
    }),
    prisma.readingHistory.findMany({
      where: { userId },
      include: {
        book: {
          include: { category: true },
        },
      },
      orderBy: { lastRead: 'desc' },
    }),
    prisma.favorite.findMany({
      where: { userId },
      include: {
        book: {
          include: { category: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.order.findMany({
      where: { userId },
      include: {
        items: {
          include: { book: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    }),
  ])

  const lastReadItem = readingHistory[0] || null

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        
        {/* Header */}
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-4xl">📖</span>
            <h1 className="text-3xl sm:text-4xl font-black text-white">مكتبتي الشخصية</h1>
          </div>
          <p className="text-gray-400 text-sm">
            كتبك المشتراة، وسجل قراءاتك، ومتابعة الصفحات التي توقفت عندها
          </p>
        </div>

        {/* Continue Reading Banner */}
        {lastReadItem && (
          <div className="glass-dark p-6 sm:p-8 rounded-3xl border border-primary/30 shadow-purple mb-12 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <div className="relative w-20 h-28 rounded-xl overflow-hidden glass shrink-0">
                {lastReadItem.book.cover ? (
                  <ImageWithFallback
                    src={lastReadItem.book.cover}
                    alt={lastReadItem.book.title}
                    className="object-cover"
                    fallback={<span className="text-3xl">📘</span>}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-3xl">📘</div>
                )}
              </div>
              <div>
                <span className="text-xs text-primary-400 font-semibold mb-1 block">تابع القراءة من حيث توقفت ⚡</span>
                <h3 className="text-lg sm:text-xl font-bold text-white mb-1">{lastReadItem.book.title}</h3>
                <p className="text-xs text-gray-400 mb-2">{lastReadItem.book.author}</p>
                <div className="flex items-center gap-2 text-xs text-primary-300">
                  <span>وصلت لصفحة: <b className="text-white">{lastReadItem.currentPage}</b></span>
                  <span>•</span>
                  <span>آخر قراءة: {formatDate(lastReadItem.lastRead)}</span>
                </div>
              </div>
            </div>

            <Link
              href={`/books/${lastReadItem.book.id}/read`}
              className="btn-primary px-8 py-3.5 rounded-xl font-bold text-sm whitespace-nowrap shadow-purple"
            >
              متابعة القراءة الآن ←
            </Link>
          </div>
        )}

        {/* My Books Section */}
        <div className="mb-14">
          <h2 className="section-title mb-6">الكتب المضافة لمكتبتي ({libraryItems.length})</h2>
          {libraryItems.length === 0 ? (
            <div className="glass p-12 rounded-3xl border border-white/5 text-center">
              <span className="text-5xl mb-3 block">📚</span>
              <h3 className="text-lg font-bold text-white mb-2">مكتبتك فارغة حالياً</h3>
              <p className="text-gray-400 text-xs max-w-sm mx-auto mb-6">
                استكشف الكتب المجانية وأضفها إلى مكتبتك، أو قم بشراء كتبك المفضلة لتظهر هنا.
              </p>
              <Link href="/books" className="btn-primary text-xs px-6 py-3 rounded-xl font-bold inline-block">
                تصفح الكتب
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {libraryItems.map(item => (
                <div key={item.id} className="glass rounded-2xl overflow-hidden border border-white/5 p-3 flex flex-col justify-between">
                  <div className="relative aspect-[3/4] rounded-xl overflow-hidden mb-3 bg-dark-50">
                    {item.book.cover ? (
                      <ImageWithFallback
                        src={item.book.cover}
                        alt={item.book.title}
                        className="object-cover"
                        fallback={<span className="text-4xl">📗</span>}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl">📗</div>
                    )}
                  </div>
                  <div>
                    <h4 className="text-white font-bold text-xs line-clamp-1 mb-1">{item.book.title}</h4>
                    <p className="text-gray-400 text-[11px] mb-3">{item.book.author}</p>
                    <Link
                      href={`/books/${item.book.id}/read`}
                      className="btn-primary w-full py-2 text-center text-xs font-bold rounded-lg block"
                    >
                      اقرأ الآن
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Purchase History */}
        <div>
          <h2 className="section-title mb-6">سجل المشتريات ({orders.length})</h2>
          {orders.length === 0 ? (
            <div className="glass p-8 rounded-2xl border border-white/5 text-center text-xs text-gray-500">
              لا توجد عمليات شراء سابقة بعد.
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map(order => (
                <div key={order.id} className="glass p-4 rounded-2xl border border-white/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-white font-bold text-sm">طلب رقم: {order.orderNumber}</span>
                      <span className="badge-free text-[10px]">مكتمل ومؤكد</span>
                    </div>
                    <div className="text-xs text-gray-400">
                      <span>الكتب: {order.items.map(i => i.book.title).join('، ')}</span>
                    </div>
                    <span className="text-[10px] text-gray-500">{formatDate(order.createdAt)}</span>
                  </div>
                  <div className="text-left">
                    <span className="text-gold font-bold text-base block">{formatPrice(order.total)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  )
}

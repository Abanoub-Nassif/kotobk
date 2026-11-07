import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import MainLayout from '@/components/layout/MainLayout'
import Link from 'next/link'
import ImageWithFallback from '@/components/ImageWithFallback'
import { formatPrice } from '@/lib/utils'

export const dynamic = 'force-dynamic'

export default async function FavoritesPage() {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as any)?.id

  if (!session || !userId) {
    redirect('/auth/login?callbackUrl=/favorites')
  }

  const favorites = await prisma.favorite.findMany({
    where: { userId },
    include: {
      book: {
        include: {
          category: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <MainLayout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="mb-8">
          <h1 className="text-3xl font-black text-white mb-2">المفضلة ❤️</h1>
          <p className="text-gray-400 text-xs">الكتب التي قمت بحفظها في قائمتك المفضلة للعودة إليها لاحقاً</p>
        </div>

        {favorites.length === 0 ? (
          <div className="glass p-12 sm:p-16 rounded-3xl border border-white/5 text-center">
            <span className="text-6xl mb-4 block">🤍</span>
            <h2 className="text-xl font-bold text-white mb-2">قائمتك المفضلة فارغة</h2>
            <p className="text-gray-400 text-xs max-w-sm mx-auto mb-6">
              لم تقم بإضافة أي كتاب إلى المفضلة بعد. تصفح الكتب واضغط على رمز القلب لإضافته هنا!
            </p>
            <Link href="/books" className="btn-primary text-xs px-8 py-3.5 rounded-xl font-bold inline-block shadow-purple">
              تصفح الكتب الآن 📚
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
            {favorites.map(fav => (
              <div
                key={fav.id}
                className="glass rounded-2xl border border-white/5 overflow-hidden hover:border-primary/40 transition-all group flex flex-col justify-between"
              >
                <Link href={`/books/${fav.book.id}`} className="block relative aspect-[3/4] bg-dark-50 overflow-hidden">
                  {fav.book.cover ? (
                    <ImageWithFallback
                      src={fav.book.cover}
                      alt={fav.book.title}
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                      fallback={<span className="text-4xl">📘</span>}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-4xl">📘</div>
                  )}
                  {fav.book.isFree ? (
                    <span className="absolute top-2 right-2 bg-emerald-500/90 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                      مجاني
                    </span>
                  ) : (
                    <span className="absolute top-2 right-2 bg-primary/90 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                      {formatPrice(fav.book.price)}
                    </span>
                  )}
                </Link>

                <div className="p-3">
                  <span className="text-[10px] text-primary-300 block mb-1">
                    {fav.book.category?.name || 'عام'}
                  </span>
                  <Link href={`/books/${fav.book.id}`}>
                    <h3 className="font-bold text-white text-xs line-clamp-1 group-hover:text-primary-300 transition-colors">
                      {fav.book.title}
                    </h3>
                  </Link>
                  <p className="text-gray-400 text-[11px] line-clamp-1 mt-0.5">{fav.book.author}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  )
}

import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import MainLayout from '@/components/layout/MainLayout'
import Link from 'next/link'
import ImageWithFallback from '@/components/ImageWithFallback'
import { formatPrice } from '@/lib/utils'
import { Book, BookOpen, Heart } from 'lucide-react'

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
<h1 className="text-3xl font-black text-ink mb-2">المفضلة <Heart className="inline w-6 h-6 align-[-3px]" strokeWidth={1.75} /></h1>
<p className="text-ink-muted text-xs">الكتب التي قمت بحفظها في قائمتك المفضلة للعودة إليها لاحقاً</p>
</div>

        {favorites.length === 0 ? (
          <div className="mx-auto flex min-h-[360px] w-full max-w-lg flex-col items-center justify-center rounded-xl border bg-white px-6 py-12 text-center" style={{ borderColor: 'var(--border)', boxShadow: 'var(--shadow-sm)' }}>
<div className="mb-5 flex h-24 w-24 items-center justify-center rounded-full" style={{ background: 'var(--accent-soft)' }}>
        <Heart className="h-14 w-14" style={{ color: 'var(--accent-strong)' }} strokeWidth={1.4} />
      </div>
<h2 className="text-xl font-bold text-ink mb-2">قائمتك المفضلة فارغة</h2>
<p className="text-ink-muted text-xs max-w-sm mx-auto mb-6">
              لم تقم بإضافة أي كتاب إلى المفضلة بعد. تصفح الكتب واضغط على رمز القلب لإضافته هنا!
            </p>
<Link href="/books" className="btn-primary text-xs px-8 py-3.5 rounded-xl font-bold inline-block shadow-purple">
              تصفح الكتب الآن <BookOpen className="inline w-4 h-4 align-[-2px]" strokeWidth={1.75} />
</Link>
</div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
            {favorites.map(fav => (
              <div
                key={fav.id}
                className="glass rounded-2xl border border-black/[0.06] overflow-hidden hover:border-primary/40 transition-all group flex flex-col justify-between"
              >
<Link href={`/books/${fav.book.id}`} className="block relative aspect-[3/4] bg-dark-50 overflow-hidden">
                  {fav.book.cover ? (
                    <ImageWithFallback
                      src={fav.book.cover}
                      alt={fav.book.title}
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                      fallback={<Book className="w-4 h-4" strokeWidth={1.75} />}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-4xl"><Book className="w-8 h-8" strokeWidth={1.5} /></div>
                  )}
                  {fav.book.isFree ? (
                    <span className="absolute top-2 right-2 text-ink text-[10px] font-bold">
                      مجاني
                    </span>
                  ) : (
                    <span className="absolute top-2 right-2 text-ink text-[10px] font-bold">
                      {formatPrice(fav.book.price)}
                    </span>
                  )}
                </Link>
<div className="p-3">
<span className="text-[10px] text-primary block mb-1">
                    {fav.book.category?.name || 'عام'}
                  </span>
<Link href={`/books/${fav.book.id}`}>
<h3 className="font-bold text-ink text-xs line-clamp-1 group-hover:text-primary transition-colors">
                      {fav.book.title}
                    </h3>
</Link>
<p className="text-ink-muted text-[11px] line-clamp-1 mt-0.5">{fav.book.author}</p>
</div>
</div>
            ))}
          </div>
        )}
      </div>
</MainLayout>
  )
}

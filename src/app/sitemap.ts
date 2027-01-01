import type { MetadataRoute } from 'next'
import { prisma } from '@/lib/prisma'

const base = 'https://kotobk.vercel.app'

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date()

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: `${base}/books`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${base}/categories`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${base}/videos`, lastModified: now, changeFrequency: 'weekly', priority: 0.6 },
    { url: `${base}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${base}/contact`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${base}/faq`, lastModified: now, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${base}/privacy`, lastModified: now, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${base}/terms`, lastModified: now, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${base}/refund`, lastModified: now, changeFrequency: 'yearly', priority: 0.2 },
  ]

  try {
    const [books, categories] = await Promise.all([
      prisma.book.findMany({
        where: { isPublished: true },
        select: { id: true, updatedAt: true },
        take: 5000,
      }),
      prisma.category.findMany({
        where: { isActive: true },
        select: { slug: true, updatedAt: true },
        take: 500,
      }),
    ])

    return [
      ...staticRoutes,
      ...categories.map(c => ({
        url: `${base}/categories/${c.slug}`,
        lastModified: c.updatedAt,
        changeFrequency: 'weekly' as const,
        priority: 0.7,
      })),
      ...books.map(b => ({
        url: `${base}/books/${b.id}`,
        lastModified: b.updatedAt,
        changeFrequency: 'monthly' as const,
        priority: 0.8,
      })),
    ]
  } catch {
    // لو الداتابيز مش متاحة وقت البناء، منكسرش البناء — نرجع المسارات الثابتة فقط
    return staticRoutes
  }
}

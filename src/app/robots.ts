import type { MetadataRoute } from 'next'

const base = 'https://kotobk.vercel.app'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/api/', '/profile', '/cart', '/checkout', '/library', '/favorites', '/auth/'],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  }
}

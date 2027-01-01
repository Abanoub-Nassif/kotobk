import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'كتبك',
    short_name: 'كتبك',
    description: 'متجر كتب إلكترونية عربي: اقرأ كتب PDF أونلاين وابنِ مكتبتك الخاصة.',
    start_url: '/',
    display: 'standalone',
    background_color: '#F5F5F7',
    theme_color: '#FFFFFF',
    dir: 'rtl',
    lang: 'ar',
    icons: [
      { src: '/icon.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icon.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}

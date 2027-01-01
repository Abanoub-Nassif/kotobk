import type { Metadata, Viewport } from 'next'
import './globals.css'
import { Providers } from './providers'
import { Toaster } from 'react-hot-toast'

export const metadata: Metadata = {
  metadataBase: new URL('https://kotobk.vercel.app'),
  title: {
    default: 'كتبك',
    template: '%s — كتبك',
  },
  description:
    'متجر كتب إلكترونية عربي: اقرأ كتب PDF أونلاين، حمّل الكتب، وابنِ مكتبتك الخاصة.',
  applicationName: 'كتبك',
  keywords: ['كتب إلكترونية', 'كتب PDF', 'مكتبة عربية', 'كتبك', 'kotobk'],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'ar_EG',
    url: 'https://kotobk.vercel.app',
    siteName: 'كتبك',
    title: 'كتبك',
    description: 'اقرأ كتب PDF أونلاين وابنِ مكتبتك الخاصة.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'كتبك',
    description: 'اقرأ كتب PDF أونلاين وابنِ مكتبتك الخاصة.',
  },
  appleWebApp: {
    capable: true,
    title: 'كتبك',
    statusBarStyle: 'default',
  },
  manifest: '/manifest.webmanifest',
  robots: { index: true, follow: true },
}

// قيم الباليت (مطابقة لـ :root في globals.css)
const palette = {
  canvas: '#F5F5F7',
  textPrimary: '#1C1C1E',
  surface: '#FFFFFF',
  border: 'rgba(9,18,30,0.10)',
  success: '#2E9E6B',
  error: '#D64545',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: palette.surface,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <meta name="google-site-verification" content="JRGg6kerezImw9D8pSl1EQjzZ2jSPVNbWSbWpgCsHQ8" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;500;600;700&family=Tajawal:wght@400;500;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-arabic" suppressHydrationWarning>
        <Providers>
          {children}
          <Toaster
            position="top-center"
            toastOptions={{
              style: {
                background: palette.surface,
                color: palette.textPrimary,
                border: `1px solid ${palette.border}`,
                borderRadius: '10px',
                fontFamily: 'Cairo, sans-serif',
                direction: 'rtl',
                fontSize: '0.9rem',
              },
              success: {
                iconTheme: {
                  primary: palette.success,
                  secondary: palette.canvas,
                },
              },
              error: {
                iconTheme: {
                  primary: palette.error,
                  secondary: palette.canvas,
                },
              },
            }}
          />
        </Providers>
      </body>
    </html>
  )
}

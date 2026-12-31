import type { Metadata, Viewport } from 'next'
import './globals.css'
import { Providers } from './providers'
import { Toaster } from 'react-hot-toast'

export const metadata: Metadata = {
  title: 'كتبك | KOTOBK - عالم من الكتب بين يديك',
  description: 'اكتشف عوالم جديدة، واقرأ قصصًا ومعارف لا تنتهي مع كتبك - متجر الكتب الإلكترونية العربي',
  keywords: 'كتب إلكترونية، كتب pdf، مكتبة عربية، كتبك، kotobk',
  openGraph: {
    title: 'كتبك | KOTOBK',
    description: 'عالم من الكتب بين يديك',
    locale: 'ar_EG',
    type: 'website',
  },
}

// قيم الباليت (مطابقة لـ :root في globals.css)
const palette = {
  canvas: '#FFFFFF',
  textPrimary: '#1D1D1F',
  surface: '#F3F9FE',
  border: 'rgba(16,38,58,0.12)',
  success: '#2F9E63',
  error: '#D64545',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: palette.canvas,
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
                background: palette.canvas,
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

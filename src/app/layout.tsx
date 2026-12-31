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

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#0B0B0C',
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
          href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Cairo:wght@300;400;500;600;700&display=swap"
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
                background: '#141416',
                color: '#EDEAE5',
                border: '1px solid rgba(237,234,229,0.10)',
                borderRadius: '10px',
                fontFamily: 'Cairo, sans-serif',
                direction: 'rtl',
                fontSize: '0.9rem',
              },
              success: {
                iconTheme: {
                  primary: '#8FBF9A',
                  secondary: '#141416',
                },
              },
              error: {
                iconTheme: {
                  primary: '#D88A8A',
                  secondary: '#141416',
                },
              },
            }}
          />
        </Providers>
      </body>
    </html>
  )
}

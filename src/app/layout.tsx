import type { Metadata } from 'next'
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
          href="https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;500;600;700;800;900&family=Tajawal:wght@300;400;500;700;800;900&display=swap"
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
                background: '#1A1A2E',
                color: '#E2E8F0',
                border: '1px solid rgba(124,58,237,0.4)',
                fontFamily: 'Cairo, sans-serif',
                direction: 'rtl',
              },
              success: {
                iconTheme: {
                  primary: '#10B981',
                  secondary: '#1A1A2E',
                },
              },
              error: {
                iconTheme: {
                  primary: '#EF4444',
                  secondary: '#1A1A2E',
                },
              },
            }}
          />
        </Providers>
      </body>
    </html>
  )
}

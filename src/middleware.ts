import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getToken } from 'next-auth/jwt'

export async function middleware(request: NextRequest) {
  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET })
  const { pathname } = request.nextUrl

  // Protect admin routes
  if (pathname.startsWith('/admin')) {
    if (!token) {
      return NextResponse.redirect(new URL('/auth/login?callbackUrl=/admin', request.url))
    }
    if ((token as any).role !== 'admin') {
      return NextResponse.redirect(new URL('/', request.url))
    }
  }

  // Protect authenticated routes
  if (pathname.startsWith('/library') || pathname.startsWith('/profile')) {
    if (!token) {
      return NextResponse.redirect(new URL(`/auth/login?callbackUrl=${pathname}`, request.url))
    }
  }

  // Redirect logged-in users away from auth pages
  if (token && (pathname.startsWith('/auth/login') || pathname.startsWith('/auth/register'))) {
    return NextResponse.redirect(new URL('/', request.url))
  }

  return NextResponse.next()
}
import { withAuth } from 'next-auth/middleware'

export default withAuth({
  callbacks: {
    authorized: ({ token }) => token?.role === 'admin',
  },
})

export const config = {
  matcher: ['/admin/:path*', '/library/:path*', '/profile/:path*', '/auth/:path*'],
}


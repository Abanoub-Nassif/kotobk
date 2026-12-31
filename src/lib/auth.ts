import NextAuth, { NextAuthOptions, getServerSession } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import { prisma } from './prisma'
import bcrypt from 'bcryptjs'
import { rateLimit } from './utils'

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('بريد إلكتروني أو كلمة مرور غير صحيحة')
        }

        // ١٠ محاولات دخول كل دقيقة لكل إيميل
        const limit = rateLimit(`login:${String(credentials.email).toLowerCase()}`, 10, 60_000)
        if (!limit.allowed) {
          throw new Error('محاولات دخول كثيرة، جرب تاني بعد دقيقة')
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        })

        if (!user) {
          throw new Error('لا يوجد حساب بهذا البريد الإلكتروني')
        }

        if (!user.isActive) {
          throw new Error('تم تعليق هذا الحساب. تواصل مع الدعم')
        }

        const isValid = await bcrypt.compare(credentials.password, user.password)
        if (!isValid) {
          throw new Error('كلمة المرور غير صحيحة')
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.avatar,
          role: user.role,
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.role = (user as any).role
      }

      // الدور وحالة الحساب بيتقروا من الداتابيز كل مرة،
      // عشان حظر مستخدم أو سحب صلاحية أدمن يسري فورًا مش بعد ٣٠ يوم
      if (token.id) {
        const dbUser = await prisma.user.findUnique({
          where: { id: token.id as string },
          select: { role: true, isActive: true },
        })
        if (!dbUser || dbUser.isActive === false) return null as any
        token.role = dbUser.role
      }

      return token
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id
        ;(session.user as any).role = token.role
      }
      return session
    },
  },
  pages: {
    signIn: '/auth/login',
    error: '/auth/error',
  },
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  secret: process.env.NEXTAUTH_SECRET,
}

/** فحص موحّد لصلاحية الأدمن — بيرجع الجلسة أو null */
export async function requireAdmin() {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role
  if (!session || role !== 'admin') return null
  return session
}

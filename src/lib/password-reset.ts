import crypto from 'crypto'
import { prisma } from './prisma'

const TTL_MS = 60 * 60 * 1000 // ساعة

function secret() {
  return process.env.NEXTAUTH_SECRET || 'dev-secret'
}

function sign(payload: string, passwordHash: string) {
  return crypto
    .createHmac('sha256', secret())
    .update(`${payload}.${passwordHash.slice(-16)}`)
    .digest('base64url')
}

/** توكن موقّع مربوط بباسورد المستخدم الحالي: يتستخدم مرة واحدة وبس */
export function createResetToken(userId: string, passwordHash: string) {
  const payload = Buffer.from(
    JSON.stringify({ uid: userId, exp: Date.now() + TTL_MS })
  ).toString('base64url')

  return `${payload}.${sign(payload, passwordHash)}`
}

export async function verifyResetToken(token: string) {
  const [payload, signature] = token.split('.')
  if (!payload || !signature) return null

  let data: { uid: string; exp: number }
  try {
    data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8'))
  } catch {
    return null
  }

  if (!data?.uid || !data?.exp || data.exp < Date.now()) return null

  const user = await prisma.user.findUnique({
    where: { id: data.uid },
    select: { id: true, email: true, name: true, password: true },
  })
  if (!user) return null

  const expected = sign(payload, user.password)
  const a = Buffer.from(signature)
  const b = Buffer.from(expected)
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null

  return user
}

/**
 * إرسال الإيميل. المزوّد متغير واحد: RESEND_API_KEY.
 * لو مش متظبط، الرابط بيطبع في اللوج (للتطوير).
 */
export async function sendResetEmail(to: string, name: string, link: string) {
  const apiKey = process.env.RESEND_API_KEY
  const from = process.env.EMAIL_FROM || 'كتبك <onboarding@resend.dev>'

  if (!apiKey) {
    console.warn('[password-reset] RESEND_API_KEY غير متظبط. الرابط:', link)
    return { sent: false }
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to,
      subject: 'تعيين كلمة مرور جديدة لحسابك في كتبك',
      html: `
        <div style="font-family:system-ui,Segoe UI,Tahoma,sans-serif;direction:rtl;text-align:right;padding:24px">
          <h2 style="color:#1C1C1E;margin:0 0 12px">أهلًا ${name || ''}</h2>
          <p style="color:#5B6B80;line-height:1.8;margin:0 0 20px">
            وصلنا طلب لتعيين كلمة مرور جديدة لحسابك في كتبك. الرابط صالح لمدة ساعة ويُستخدم مرة واحدة.
          </p>
          <a href="${link}" style="display:inline-block;background:#1F6FE0;color:#fff;text-decoration:none;padding:12px 24px;border-radius:12px;font-weight:600">
            تعيين كلمة المرور الجديدة
          </a>
          <p style="color:#5B6B80;font-size:13px;line-height:1.7;margin-top:20px">
            لو مش إنت اللي طلبت ده، تجاهل الرسالة — كلمة مرورك مش هتتغير.
          </p>
        </div>`,
    }),
  })

  if (!res.ok) {
    const detail = await res.text()
    console.error('[password-reset] فشل إرسال الإيميل:', res.status, detail)
    return { sent: false }
  }

  return { sent: true }
}

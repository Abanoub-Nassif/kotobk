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

/** إعدادات SMTP: من جدول الإعدادات أولًا، وfallback لمتغيرات البيئة */
async function smtpConfig() {
  const rows = await prisma.siteSettings.findMany({
    where: { key: { in: ['smtp_host', 'smtp_port', 'smtp_user', 'smtp_pass', 'smtp_from_name'] } },
    select: { key: true, value: true },
  })
  const map: Record<string, string> = {}
  rows.forEach(r => { map[r.key] = r.value })

  return {
    host: map.smtp_host || process.env.SMTP_HOST || '',
    port: Number(map.smtp_port || process.env.SMTP_PORT || 587),
    user: map.smtp_user || process.env.SMTP_USER || '',
    pass: map.smtp_pass || process.env.SMTP_PASS || '',
    fromName: map.smtp_from_name || process.env.SMTP_FROM_NAME || 'كتبك',
  }
}

export async function sendResetEmail(to: string, name: string, link: string) {
  const cfg = await smtpConfig()

  if (!cfg.host || !cfg.user || !cfg.pass) {
    console.warn('[password-reset] إعدادات SMTP ناقصة. الرابط:', link)
    return { sent: false }
  }

  const mod: any = await import('nodemailer')
  const nodemailer = mod.default ?? mod
  const transporter = nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.port === 465,
    auth: { user: cfg.user, pass: cfg.pass },
  })

  const html = `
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
    </div>`

  try {
    await transporter.sendMail({
      from: `"${cfg.fromName}" <${cfg.user}>`,
      to,
      subject: 'تعيين كلمة مرور جديدة لحسابك في كتبك',
      html,
    })
    return { sent: true }
  } catch (error) {
    console.error('[password-reset] فشل إرسال الإيميل:', error)
    return { sent: false }
  }
}

export function getSupabaseConfig() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !serviceKey) {
    throw new Error('Supabase is not configured. Set SUPABASE_URL and SUPABASE_SECRET_KEY.')
  }
  return { url: url.replace(/\/$/, ''), serviceKey }
}

export function getSupabaseHeaders(serviceKey: string) {
  return {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
  }
}

export async function createSupabaseSignedUpload(bucket: string, path: string) {
  const { url, serviceKey } = getSupabaseConfig()
  const response = await fetch(
    `${url}/storage/v1/object/upload/sign/${encodeURIComponent(bucket)}/${path.split('/').map(encodeURIComponent).join('/')}`,
    {
      method: 'POST',
      headers: { ...getSupabaseHeaders(serviceKey), 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
      cache: 'no-store',
    }
  )
  const data = await response.json()
  if (!response.ok) throw new Error(data.message || data.error || 'تعذر تجهيز رابط الرفع')

  const signedPath = data.url || data.signedURL
  if (!signedPath) throw new Error('لم يرجع Supabase رابط رفع صالحاً')
  const signedUrl = signedPath.startsWith('http')
    ? signedPath
    : `${url}/storage/v1${signedPath.startsWith('/') ? signedPath : `/${signedPath}`}`
  return { signedUrl, token: new URL(signedUrl).searchParams.get('token') }
}

export async function createSupabaseSignedRead(bucket: string, path: string, expiresIn: number) {
  const { url, serviceKey } = getSupabaseConfig()
  const response = await fetch(
    `${url}/storage/v1/object/sign/${encodeURIComponent(bucket)}/${path.split('/').map(encodeURIComponent).join('/')}`,
    {
      method: 'POST',
      headers: { ...getSupabaseHeaders(serviceKey), 'Content-Type': 'application/json' },
      body: JSON.stringify({ expiresIn }),
      cache: 'no-store',
    }
  )
  const data = await response.json()
  if (!response.ok) throw new Error(data.message || data.error || 'تعذر تجهيز رابط قراءة الملف')
  const signedPath = data.signedURL || data.signedUrl
  if (!signedPath) throw new Error('لم يرجع Supabase رابط قراءة صالحاً')
  return signedPath.startsWith('http')
    ? signedPath
    : `${url}/storage/v1${signedPath.startsWith('/') ? signedPath : `/${signedPath}`}`
}
